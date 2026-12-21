import test from "node:test";
import assert from "node:assert/strict";
import { evaluateUsage } from "../../src/modules/usage/usageMonitor.js";

test("flags WARNING at 80% and LIMIT_EXCEEDED at 100%+", () => {
  const res = evaluateUsage({ apiUsed: 10500, apiLimit: 10000, storageUsedGb: 42, storageLimitGb: 50, usersUsed: 10, usersLimit: 25 });
  assert.equal(res.hasAlert, true);
  assert.equal(res.items.find((i) => i.key === "api").status, "LIMIT_EXCEEDED");
  assert.equal(res.items.find((i) => i.key === "storage").status, "WARNING");
  assert.equal(res.items.find((i) => i.key === "users").status, "HEALTHY");
  assert.equal(res.alerts.length, 2);
});
