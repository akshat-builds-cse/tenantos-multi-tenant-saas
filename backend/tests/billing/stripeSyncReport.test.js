import test from "node:test";
import assert from "node:assert/strict";
import { buildReconciliationReport, compareEstimatedVsActual, detectHighUsageTenants } from "../../src/modules/billing/stripeSyncReport.js";

test("reconciles usage, compares bills, and flags high-usage tenants", () => {
  const rec = buildReconciliationReport({ dbSuccessCount: 520, stripeSyncedCount: 500 });
  assert.equal(rec.status, "DRIFT_DETECTED");
  assert.equal(rec.pendingToSync, 20);

  const cmp = compareEstimatedVsActual({ estimatedRequests: 1000, actualRequests: 1200, unitPrice: 0.01, baseFee: 29 });
  assert.equal(cmp.estimatedBill, 39);
  assert.equal(cmp.actualBill, 41);
  assert.equal(cmp.variance, 2);

  const high = detectHighUsageTenants([{ id: "a", requests: 1200 }, { id: "b", requests: 9500 }], 8000);
  assert.equal(high.length, 1);
  assert.equal(high[0].id, "b");
});
