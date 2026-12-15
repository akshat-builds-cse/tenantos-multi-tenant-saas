import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import express from "express";
import { createApiKeyRouter } from "../../src/modules/apikeys/routes.js";
import { createTenantRateLimiter } from "../../src/middleware/rateLimiter.js";

function createMockKeyDb() {
  const keys = [];
  let seq = 1;
  const ApiKey = {
    find() {
      return {
        sort() {
          return {
            async lean() {
              return [...keys].reverse();
            },
          };
        },
      };
    },
    async create(payload) {
      const doc = { _id: `65c00000000000000000000${seq++}`, ...payload, createdAt: new Date() };
      keys.push(doc);
      return doc;
    },
    async findByIdAndUpdate(id, update) {
      const item = keys.find((k) => String(k._id) === String(id));
      if (!item) return null;
      Object.assign(item, update.$set || {});
      return item;
    },
  };
  return { models: { ApiKey } };
}

test("Tenant API keys lifecycle (SHA-256 hashed) and tenant rate limiter", async (t) => {
  const db = createMockKeyDb();
  const app = express();
  app.use(express.json());
  app.use(createTenantRateLimiter({ max: 5, windowMs: 60_000 }));
  app.use((req, _res, next) => {
    req.tenantDb = db;
    next();
  });
  app.use("/api/keys", createApiKeyRouter());

  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, r));
  t.after(() => server.close());

  const owner = JSON.stringify({ id: "u1", role: "owner" });
  const member = JSON.stringify({ id: "u2", role: "member" });
  const base = `http://127.0.0.1:${server.address().port}`;

  // 1. Member denied -> 403
  const r1 = await fetch(`${base}/api/keys`, {
    headers: { "x-tenant-id": "alpha", "x-demo-user": member },
  });
  assert.equal(r1.status, 403);

  // 2. Owner creates API key -> 201 + plaintext returned once
  const r2 = await fetch(`${base}/api/keys`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-tenant-id": "alpha", "x-demo-user": owner },
    body: JSON.stringify({ name: "CI Deploy Key", role: "admin" }),
  });
  assert.equal(r2.status, 201);
  const created = await r2.json();
  assert.ok(created.data.plaintextKey.startsWith("tos_live_"));

  // 3. List keys never exposes plaintextKey
  const r3 = await fetch(`${base}/api/keys`, {
    headers: { "x-tenant-id": "alpha", "x-demo-user": owner },
  });
  const list = await r3.json();
  assert.equal(list.data.length, 1);
  assert.equal(list.data[0].plaintextKey, undefined);

  // 4. Revoke key -> 200
  const r4 = await fetch(`${base}/api/keys/${created.data.id}`, {
    method: "DELETE",
    headers: { "x-tenant-id": "alpha", "x-demo-user": owner },
  });
  assert.equal(r4.status, 200);

  // 5. Rate limiter triggers 429 on 6th request
  await fetch(`${base}/api/keys`, { headers: { "x-tenant-id": "alpha", "x-demo-user": owner } });
  const r6 = await fetch(`${base}/api/keys`, { headers: { "x-tenant-id": "alpha", "x-demo-user": owner } });
  assert.equal(r6.status, 429);
});
