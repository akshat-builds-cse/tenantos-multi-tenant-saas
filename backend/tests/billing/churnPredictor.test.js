import test from "node:test";
import assert from "node:assert/strict";
import { predictChurnRisk } from "../../src/modules/billing/churnPredictor.js";

test("classifies HIGH, MEDIUM, and LOW churn risk with retention offers", () => {
  const hi = predictChurnRisk({ failedPayments: 2, usageDropPct: 40, daysInactive: 10, openTickets: 2 });
  assert.equal(hi.risk, "HIGH");
  assert.match(hi.offer, /25%/);

  const med = predictChurnRisk({ failedPayments: 1, usageDropPct: 25, daysInactive: 5 });
  assert.equal(med.risk, "MEDIUM");

  const low = predictChurnRisk({ failedPayments: 0, usageDropPct: 5, daysInactive: 1 });
  assert.equal(low.risk, "LOW");
});
