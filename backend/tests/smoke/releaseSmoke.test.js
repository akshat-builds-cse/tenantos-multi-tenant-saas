import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import express from "express";
import { createTenantRateLimiter } from "../../src/middleware/rateLimiter.js";
import { createProjectRouter } from "../../src/modules/projects/routes.js";
import { trackUsage } from "../../src/modules/usage/middleware.js";
import { createUsageRouter } from "../../src/modules/usage/routes.js";
import { createBillingRouter } from "../../src/modules/billing/routes.js";
import { createAuditRouter } from "../../src/modules/audit/routes.js";
import { createApiKeyRouter } from "../../src/modules/apikeys/routes.js";

function createSmokeDb() {
  const projects = [];
  const usage = [];
  const billingAccounts = [];
  const audits = [];
  const keys = [];
  let seq = 1;

  const Project = {
    find() {
      return { async sort() { return [...projects]; } };
    },
    async create(payload) {
      const doc = { _id: `65d00000000000000000000${seq++}`, ...payload, createdAt: new Date(), updatedAt: new Date() };
      projects.push(doc);
      return doc;
    },
  };

  const UsageEvent = {
    find() { return { async lean() { return [...usage]; } }; },
    async create(payload) { usage.push(payload); return payload; },
  };

  const BillingAccount = {
    findOne() {
      const doc = billingAccounts[0] || null;
      return {
        async lean() { return doc ? { ...doc } : null; },
        then(resolve) { resolve(doc); },
      };
    },
    async create(payload) { billingAccounts[0] = payload; return payload; },
  };

  const AuditLog = {
    find() {
      return { sort() { return { limit() { return { async lean() { return [...audits]; } }; } }; } };
    },
    async create(payload) { audits.push(payload); return payload; },
  };

  const ApiKey = {
    find() { return { sort() { return { async lean() { return [...keys]; } }; } }; },
    async create(payload) { const d = { _id: "65d000000000000000000099", ...payload }; keys.push(d); return d; },
  };

  return { models: { Project, UsageEvent, BillingAccount, AuditLog, ApiKey } };
}

test("Release smoke test: all Member 4 modules respond with valid envelopes", async (t) => {
  const db = createSmokeDb();
  const app = express();
  app.use(express.json());
  app.use("/api", createTenantRateLimiter({ max: 50, windowMs: 60_000 }));
  app.use((req, _res, next) => {
    req.tenantDb = db;
    next();
  });

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/projects", createProjectRouter({ trackUsage }));
  app.use("/api/usage", createUsageRouter());
  app.use("/api/billing", createBillingRouter());
  app.use("/api/audit", createAuditRouter());
  app.use("/api/keys", createApiKeyRouter());

  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, r));
  t.after(() => server.close());

  const base = `http://127.0.0.1:${server.address().port}`;
  const headers = {
    "content-type": "application/json",
    "x-tenant-id": "alpha",
    "x-demo-user": JSON.stringify({ id: "65d000000000000000000001", role: "owner" }),
  };

  const h = await fetch(`${base}/api/health`);
  assert.equal(h.status, 200);
  assert.ok(h.headers.get("x-ratelimit-limit"));

  const p = await fetch(`${base}/api/projects`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name: "Smoke Check Project", priority: "high" }),
  });
  assert.equal(p.status, 201);

  await new Promise((r) => setTimeout(r, 20));

  for (const ep of ["/api/projects", "/api/usage", "/api/billing", "/api/audit", "/api/keys"]) {
    const res = await fetch(`${base}${ep}`, { headers });
    assert.equal(res.status, 200, `Expected 200 for ${ep}`);
    const body = await res.json();
    assert.equal(body.success, true);
  }
});
