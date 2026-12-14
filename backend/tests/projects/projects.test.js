import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import express from "express";
import { createProjectRouter } from "../../src/modules/projects/routes.js";

function makeObjectId(hexSuffix) {
  return `65a00000000000000000${hexSuffix.padStart(4, "0")}`;
}

function createInMemoryTenantDb(tenantName, userIds = []) {
  const store = [];
  let seq = 1;

  const ProjectModel = {
    find(filter = {}) {
      const filtered = store.filter((doc) => {
        if (filter.status && doc.status !== filter.status) return false;
        if (filter.name?.$regex) {
          const rx = new RegExp(filter.name.$regex, filter.name.$options || "");
          if (!rx.test(doc.name)) return false;
        }
        return true;
      });
      return {
        async sort() {
          return [...filtered].reverse();
        },
      };
    },
    async create(payload) {
      const now = new Date();
      const doc = {
        _id: makeObjectId(String(seq++)),
        name: payload.name,
        description: payload.description ?? "",
        status: payload.status ?? "planned",
        assignedTo: payload.assignedTo ?? [],
        createdBy: payload.createdBy ?? null,
        createdAt: now,
        updatedAt: now,
      };
      store.push(doc);
      return doc;
    },
    async findByIdAndUpdate(id, update) {
      const idx = store.findIndex((d) => String(d._id) === String(id));
      if (idx === -1) return null;
      store[idx] = {
        ...store[idx],
        ...(update.$set || {}),
        updatedAt: new Date(),
      };
      return store[idx];
    },
    async findByIdAndDelete(id) {
      const idx = store.findIndex((d) => String(d._id) === String(id));
      if (idx === -1) return null;
      const [removed] = store.splice(idx, 1);
      return removed;
    },
  };

  const UserModel = {
    find(query = {}) {
      const ids = (query._id?.$in || []).map(String);
      const matched = userIds
        .filter((uid) => ids.includes(String(uid)))
        .map((uid) => ({ _id: uid }));
      return {
        select() {
          return {
            async lean() {
              return matched;
            },
          };
        },
      };
    },
  };

  return {
    name: tenantName,
    models: {
      Project: ProjectModel,
      User: UserModel,
    },
  };
}

function createTestApp(tenantDbs) {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    const tenantKey = req.headers["x-tenant-id"] || "alpha";
    req.tenantDb = tenantDbs[tenantKey];
    next();
  });
  app.use("/api/projects", createProjectRouter());
  return app;
}

async function request(server, method, path, { headers = {}, body } = {}) {
  const addr = server.address();
  const res = await fetch(`http://127.0.0.1:${addr.port}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json };
}

test("Projects RBAC, validation, CRUD, and cross-tenant isolation", async (t) => {
  const alphaUser1 = makeObjectId("a001");
  const betaUser1 = makeObjectId("b001");

  const tenantDbs = {
    alpha: createInMemoryTenantDb("tenant_alpha", [alphaUser1]),
    beta: createInMemoryTenantDb("tenant_beta", [betaUser1]),
  };

  const app = createTestApp(tenantDbs);
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  t.after(() => server.close());

  const ownerAlpha = JSON.stringify({ id: alphaUser1, role: "owner" });
  const viewerAlpha = JSON.stringify({ id: alphaUser1, role: "viewer" });
  const memberAlpha = JSON.stringify({ id: alphaUser1, role: "member" });
  const ownerBeta = JSON.stringify({ id: betaUser1, role: "owner" });

  // 1. Unauthenticated -> 401
  const unauth = await request(server, "GET", "/api/projects");
  assert.equal(unauth.status, 401);
  assert.equal(unauth.json.success, false);
  assert.equal(unauth.json.error.code, "UNAUTHENTICATED");

  // 2. Viewer cannot create -> 403
  const viewerCreate = await request(server, "POST", "/api/projects", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": viewerAlpha },
    body: { name: "Blocked Project" },
  });
  assert.equal(viewerCreate.status, 403);
  assert.equal(viewerCreate.json.error.code, "PERMISSION_DENIED");

  // 3. Cross-tenant assignee rejected -> 400 VALIDATION_ERROR
  const badAssignee = await request(server, "POST", "/api/projects", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
    body: { name: "Alpha Project", assignedTo: [betaUser1] },
  });
  assert.equal(badAssignee.status, 400);
  assert.equal(badAssignee.json.error.code, "VALIDATION_ERROR");

  // 4. Owner creates project in Alpha -> 201
  const created = await request(server, "POST", "/api/projects", {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
    body: {
      name: "Alpha Launch",
      description: "Q1 rollout",
      status: "in_progress",
      assignedTo: [alphaUser1],
    },
  });
  assert.equal(created.status, 201);
  assert.equal(created.json.success, true);
  assert.equal(created.json.data.name, "Alpha Launch");
  const alphaProjectId = created.json.data.id;

  // 5. Cross-tenant isolation: Beta sees 0 projects and gets 404 on Alpha project ID
  const betaList = await request(server, "GET", "/api/projects", {
    headers: { "x-tenant-id": "beta", "x-demo-user": ownerBeta },
  });
  assert.equal(betaList.status, 200);
  assert.equal(betaList.json.data.length, 0);

  const betaPatch = await request(server, "PATCH", `/api/projects/${alphaProjectId}`, {
    headers: { "x-tenant-id": "beta", "x-demo-user": ownerBeta },
    body: { name: "Hacked" },
  });
  assert.equal(betaPatch.status, 404);
  assert.equal(betaPatch.json.error.code, "NOT_FOUND");

  // 6. Member cannot delete -> 403, Owner can update & delete -> 200
  const memberDelete = await request(server, "DELETE", `/api/projects/${alphaProjectId}`, {
    headers: { "x-tenant-id": "alpha", "x-demo-user": memberAlpha },
  });
  assert.equal(memberDelete.status, 403);

  const ownerUpdate = await request(server, "PATCH", `/api/projects/${alphaProjectId}`, {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
    body: { status: "done" },
  });
  assert.equal(ownerUpdate.status, 200);
  assert.equal(ownerUpdate.json.data.status, "done");

  const ownerDelete = await request(server, "DELETE", `/api/projects/${alphaProjectId}`, {
    headers: { "x-tenant-id": "alpha", "x-demo-user": ownerAlpha },
  });
  assert.equal(ownerDelete.status, 200);
  assert.equal(ownerDelete.json.data.deleted, true);
});
