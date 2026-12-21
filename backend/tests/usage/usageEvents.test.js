import test from "node:test";
import assert from "node:assert/strict";
import { buildUsageEvent, forecastMonthlyUsage, breakdownByMethod } from "../../src/modules/usage/usageEvents.js";

test("marks 2xx billable, excludes failures, forecasts month-end, breaks down methods", () => {
  const ok = buildUsageEvent({ method: "POST", endpoint: "/api/projects", status: 201 });
  const fail = buildUsageEvent({ method: "GET", endpoint: "/api/projects", status: 500 });
  assert.equal(ok.billable, true);
  assert.equal(fail.billable, false);
  assert.deepEqual(breakdownByMethod([ok, fail]), { POST: 1 });
  assert.equal(forecastMonthlyUsage({ usedSoFar: 1000, daysElapsed: 10, daysInMonth: 30 }).projectedMonthEnd, 3000);
});
