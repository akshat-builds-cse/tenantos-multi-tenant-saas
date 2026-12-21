import test from "node:test";
import assert from "node:assert/strict";
import { defineCustomRole, hasPermission, requirePermission } from "../../src/middleware/rbacPolicy.js";

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
}

test("enforces role permissions and custom roles", () => {
  assert.equal(hasPermission("billing_manager", "billing:refund"), true);
  assert.equal(hasPermission("billing_manager", "apikeys:write"), false);
  assert.equal(hasPermission("developer", "integrations:write"), true);
  assert.equal(hasPermission("viewer", "projects:delete"), false);

  defineCustomRole("auditor", ["audit:read", "billing:read"]);
  assert.equal(hasPermission("auditor", "audit:read"), true);
  assert.equal(hasPermission("auditor", "billing:write"), false);
});

test("blocks cross-tenant access with 403 CROSS_TENANT_ACCESS_DENIED", () => {
  const mw = requirePermission("projects:read");
  const res = mockRes();
  let nextCalled = false;
  mw({ headers: { "x-role": "tenant_admin", "x-user-tenant-id": "acme", "x-tenant-id": "beta" } }, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.code, "CROSS_TENANT_ACCESS_DENIED");
});
