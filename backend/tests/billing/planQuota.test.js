import test from "node:test";
import assert from "node:assert/strict";
import { enforceProjectQuota } from "../../src/middleware/planQuota.js";

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
}

test("allows project creation below plan limit", async () => {
  const mw = enforceProjectQuota({
    getTenantPlan: async () => "starter",
    countProjects: async () => 1,
  });
  let called = false;
  await mw({ headers: { "x-tenant-id": "acme" } }, mockRes(), () => { called = true; });
  assert.equal(called, true);
});

test("blocks project creation with 402 PLAN_LIMIT_EXCEEDED at limit", async () => {
  const mw = enforceProjectQuota({
    getTenantPlan: async () => "starter",
    countProjects: async () => 99,
  });
  const res = mockRes();
  let called = false;
  await mw({ headers: { "x-tenant-id": "acme" } }, res, () => { called = true; });
  assert.equal(called, false);
  assert.equal(res.statusCode, 402);
  assert.equal(res.body.code, "PLAN_LIMIT_EXCEEDED");
});
