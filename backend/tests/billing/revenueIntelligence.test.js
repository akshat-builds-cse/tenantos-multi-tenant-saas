import test from "node:test";
import assert from "node:assert/strict";
import { generateRevenueInsights, getBillingRecommendations, detectPaymentAnomaly, recoverIntegration } from "../../src/modules/billing/revenueIntelligence.js";
test("phase 3 intelligence checks", async () => {
  assert.equal(generateRevenueInsights({ prevMrr: 2500, currMrr: 3000, churnPct: 2, expansionPct: 10 }).growthPct, 20);
  assert.ok(getBillingRecommendations({ currentPlan: "monthly_pro", apiUsagePct: 90 }).length >= 2);
  assert.equal(detectPaymentAnomaly({ amount: 5000, history: [29, 29, 30, 28, 31] }).anomaly, true);
  const out = await recoverIntegration({ name: "wh", maxAttempts: 3, attemptFn: async (n) => { if (n < 2) throw new Error("502"); return "OK"; } });
  assert.equal(out.recovered, true);
});
