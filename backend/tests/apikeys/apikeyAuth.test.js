import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import express from "express";
import { createApiKeyRouter } from "../../src/modules/apikeys/routes.js";
import { authenticateRequest } from "../../src/modules/apikeys/authMiddleware.js";
import { createProjectRouter } from "../../src/modules/projects/routes.js";

function createAuthDb() {
  const keys = [];
  const projects = [];
  let seq = 1;

  const ApiKey = {
    find() {
      return { sort() { return { async lean() { return [...keys]; } }; } };
    },
    async findOne(filter = {}) {
      const doc = keys.find(
        (k) => k.keyHash === filter.keyHash && (filter.revokedAt === null ? !k.revokedAt : true)
      );
      if (!doc) return null;
      return {
        ...doc,
        async save() {
          Object.assign(doc, this);
        },
      };
    },
    async create(payload) {
      const doc = { _id: `65e00000000000000000000${seq++}`, ...payload, revokedAt: null, lastUsedAt: null };
      keys.push(doc);
      return doc;
    },
    async findByIdAndUpdate(id, update) {
      const doc = keys.find((k) => String(k._id) === String(id));
      if (!doc) return null;
      Object.assign(doc, update.$set || {});
      return doc;
    },
  };

  const Project = {
    find() { return { async sort() { return [...projects]; } }; },
  };

  return { models: { ApiKey, Project } };
}

test("x-api-key authenticates /api/projects and blocks immediately after revocation", async (t) => {
  const db = createAuthDb();
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    req.tenantDb = db;
    next();
  });
  app.use("/api/keys", createApiKeyRouter());
  app.use("/api/projects", createProjectRouter({ authenticate: authenticateRequest }));

  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, r));
  t.after(() => server.close());

  const base = `http://127.0.0.1:${server.address().port}`;
  const owner = JSON.stringify({ id: "u1", role: "owner" });

  // 1. Generate key
  const gen = await fetch(`${base}/api/keys`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-demo-user": owner },
    body: JSON.stringify({ name: "Automation Script", role: "member" }),
  });
  const { data: keyData } = await gen.json();

  // 2. Call /api/projects using ONLY x-api-key -> 200 OK
  const projOk = await fetch(`${base}/api/projects`, {
    headers: { "x-api-key": keyData.plaintextKey },
  });
  assert.equal(projOk.status, 200);

  // 3. Revoke key -> 200
  await fetch(`${base}/api/keys/${keyData.id}`, {
    method: "DELETE",
    headers: { "x-demo-user": owner },
  });

  // 4. Revoked key is immediately rejected -> 401
  const projBlocked = await fetch(`${base}/api/projects`, {
    headers: { "x-api-key": keyData.plaintextKey },
  });
  assert.equal(projBlocked.status, 401);
});
