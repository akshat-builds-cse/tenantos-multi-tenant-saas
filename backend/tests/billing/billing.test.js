import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import http from "node:http";
import express from "express";
import { createProjectRouter } from "../../src/modules/projects/routes.js";
import { trackUsage } from "../../src/modules/usage/middleware.js";
import { createUsageRouter } from "../../src/modules/usage/routes.js";
import { createBillingRouter } from "../../src/modules/billing/routes.js";
import { createBillingController } from "../../src/modules/billing/controller.js";
import { syncPendingUsageForTenant } from "../../src/jobs/billingSync.js";

function makeObjectId(hexSuffix) {
  return `65b00000000000000000${hexSuffix.padStart(4, "0")}`;
}

function createInMemoryTenantDb(tenantName) {
  const projects = [];
  const usageEvents = [];
  const billingAccounts = [];
  const billingEvents = [];
  let seq = 1;

  const Project = {
    find() {
      return {
        async sort() {
          return [...projects].reverse();
        },
      };
    },
    async create(payload) {
      const now = new Date();
      const doc = {
        _id: makeObjectId(String(seq++)),
        ...payload,
        createdAt: now,
        updatedAt: now,
      };
      projects.push(doc);
      return doc;
    },
  };

  const UsageEvent = {
    find(filter = {}) {
      const matched = usageEvents.filter((ev) => {
        if (filter.month && ev.month !== filter.month) return false;
        if (filter.status && ev.status !== filter.status) return false;
        return true;
      });
      return {
        async lean() {
          return matched.map((x) => ({ ...x }));
        },
      };
    },
    async create(payload) {
      const doc = { ...payload };
      usageEvents.push(doc);
      return doc;
    },
    async updateMany(filter = {}, update = {}) {
      const ids = new Set(filter.eventId?.$in || []);
      let modified = 0;
      for (const ev of usageEvents) {
        if (ids.has(ev.eventId)) {
          Object.assign(ev, update.$set || {});
          modified++;
        }
      }
      return { modifiedCount: modified };
    },
  };

  const BillingAccount = {
    findOne() {
      const doc = billingAccounts[0] || null;
      return {
        async lean() {
          return doc ? { ...doc } : null;
        },
        then(resolve) {
          resolve(
            doc
              ? {
                  ...doc,
                  async save() {
                    Object.assign(billingAccounts[0], this);
                  },
                }
              : null
          );
        },
      };
    },
    async create(payload) {
      const doc = { ...payload };
      billingAccounts[0] = doc;
      return doc;
    },
    async findOneAndUpdate(_filter, update) {
      if (!billingAccounts[0]) return null;
      Object.assign(billingAccounts[0], update.$set || {});
      return billingAccounts[0];
    },
  };

  const BillingEvent = {
    findOne(filter = {}) {
      const found = billingEvents.find((e) => e.stripeEventId === filter.stripeEventId) || null;
      return {
        async lean() {
          return found ? { ...found } : null;
        },
      };
    },
    async create(payload) {
      const doc = { ...payload };
      billingEvents.push(doc);
      return doc;
    },
  };

  return {
    name: tenantName,
    models: { Project, UsageEvent, BillingAccount, BillingEvent },
  };
}

function createBillingTestApp(tenantDbs) {
  const app = express();
  const billingController = createBillingController();

  app.post(
    "/api/billing/webhook",
    express.raw({ type: "application/json" }),
    (req, _res, next) => {
      req.tenantDb = tenantDbs[req.headers["x-tenant-id"] || "alpha"];
      next();
    },
    billingController.webhook
  );

  app.use(express.json());
  app.use((req, _res, next) => {
    req.tenantDb = tenantDbs[req.headers["x-tenant-id"] || "alpha"];
    next();
  });

  app.use("/api/projects", createProjectRouter({ trackUsage }));
  app.use("/api/usage", createUsageRouter());
  app.use("/api/billing", createBillingRouter());
  return app;
}

async function callApi(server, method, path, { headers = {}, rawBody, body } = {}) {
  const addr = server.address();
  const res = await fetch(`http://127.0.0.1:${addr.port}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...headers,
    },
    body: rawBody ?? (body ? JSON.stringify(body) : undefined),
  });
  return { status: res.status, json: await res.json() };
}

test("Usage tracking (2xx only), billing estimate, sync job, and webhook idempotency", async (t) => {
  const prevSecret = process.env.STRIPE_WEBHOOK_SECRET;
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_secret";
  t.after(() => {
    if (prevSecret === undefined) delete process.env.STRIPE_WEBHOOK_SECRET;
    else process.env.STRIPE_WEBHOOK_SECRET = prevSecret;
  });

  const tenantDbs = {
    alpha: createInMemoryTenantDb("alpha"),
    beta: createInMemoryTenantDb("beta"),
  };

  const app = createBillingTestApp(tenantDbs);
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  t.after(() => server.close());

  const ownerAlpha = JSON.stringify({ id: makeObjectId("a001"), role: "owner" });
  const memberAlpha = JSON.stringify({ id: makeObjectId("a002"), role: "member" });
  const ownerBeta = JSON.stringify({ id: makeObjectId("b001"), role: "owner" });

  // 1. Trigger 2xx requests + 1 failing 400 request in Alpha
  await callApi(server, "POST", "/api/projects", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
    body: { name: "Alpha Tracked 1" },
  });
  await callApi(server, "GET", "/api/projects", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
  });
  // 400 validation error should NOT be counted
  await callApi(server, "POST", "/api/projects", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
    body: { name: "" },
  });

  // Give finish listener a tick to flush async usage write
  await new Promise((r) => setTimeout(r, 20));

  // 2. Member cannot read usage -> 403
  const memberUsage = await callApi(server, "GET", "/api/usage", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": memberAlpha },
  });
  assert.equal(memberUsage.status, 403);

  // 3. Owner sees exactly 2 tracked 2xx requests in Alpha; Beta sees 0
  const alphaUsage = await callApi(server, "GET", "/api/usage", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
  });
  assert.equal(alphaUsage.status, 200);
  assert.equal(alphaUsage.json.data.requestCount, 2);

  const betaUsage = await callApi(server, "GET", "/api/usage", {
    headers: { "x-tenant-id": "beta", "x-demo-user": ownerBeta },
  });
  assert.equal(betaUsage.status, 200);
  assert.equal(betaUsage.json.data.requestCount, 0);

  // 4. Billing setup (mock mode) + estimatedMinor check
  const setupRes = await callApi(server, "POST", "/api/billing/setup", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
    body: { email: "owner@alpha.test", name: "Alpha Inc" },
  });
  assert.equal(setupRes.status, 200);
  assert.equal(setupRes.json.data.status, "active");
  assert.equal(setupRes.json.data.mode, "mock");

  const billingRes = await callApi(server, "GET", "/api/billing", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
  });
  assert.equal(billingRes.status, 200);
  assert.equal(billingRes.json.data.requestCount, 2);
  assert.equal(billingRes.json.data.estimatedMinor, 10);

  // 5. Sync job marks pending usage events as sent
  const sync1 = await syncPendingUsageForTenant(tenantDbs.alpha);
  assert.equal(sync1.syncedCount, 2);
  const sync2 = await syncPendingUsageForTenant(tenantDbs.alpha);
  assert.equal(sync2.syncedCount, 0);

  // 6. Webhook rejects bad signature & deduplicates repeated stripeEventId
  const webhookPayload = JSON.stringify({
    id: "evt_test_001",
    type: "invoice.paid",
    data: { object: { id: "in_001" } },
  });

  const badSig = await callApi(server, "POST", "/api/billing/webhook", {
    headers: { "x-tenant-id": "alpha", "stripe-signature": "v1=invalid" },
    rawBody: webhookPayload,
  });
  assert.equal(badSig.status, 400);

  const validSig = crypto
    .createHmac("sha256", "whsec_test_secret")
    .update(webhookPayload)
    .digest("hex");

  const firstHook = await callApi(server, "POST", "/api/billing/webhook", {
    headers: { "x-tenant-id": "alpha", "stripe-signature": `v1=${validSig}` },
    rawBody: webhookPayload,
  });
  assert.equal(firstHook.status, 200);
  assert.equal(firstHook.json.data.deduplicated, false);

  const duplicateHook = await callApi(server, "POST", "/api/billing/webhook", {
    headers: { "x-tenant-id": "alpha", "stripe-signature": `v1=${validSig}` },
    rawBody: webhookPayload,
  });
  assert.equal(duplicateHook.status, 200);
  assert.equal(duplicateHook.json.data.deduplicated, true);
});
