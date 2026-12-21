import test from "node:test";
import assert from "node:assert/strict";
import { assignUserToProject } from "../../src/modules/projects/projectAssign.js";

test("allows same-tenant assignment and blocks cross-tenant assignment", () => {
  const proj = { id: "p1", tenantId: "alpha", assignees: [] };
  const ok = assignUserToProject({ project: proj, user: { id: "u1", tenantId: "alpha" } });
  assert.deepEqual(ok.assignees, ["u1"]);

  assert.throws(
    () => assignUserToProject({ project: ok, user: { id: "u2", tenantId: "beta" } }),
    (err) => err.statusCode === 403 && err.code === "CROSS_TENANT_ASSIGN_DENIED"
  );
});
