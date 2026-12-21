export function generateRevenueInsights({ prevMrr = 2690, currMrr = 3200, churnPct = 2.4, expansionPct = 8.5 } = {}) {
  const growthPct = prevMrr > 0 ? Math.round(((currMrr - prevMrr) / prevMrr) * 1000) / 10 : 0;
  const nrrPct = Math.round((100 + expansionPct - churnPct) * 10) / 10;
  return { growthPct, nrrPct, arr: currMrr * 12, summary: `MRR ${growthPct}% MoM, NRR ${nrrPct}%` };
}
export function getBillingRecommendations({ currentPlan = "monthly_pro", apiUsagePct = 88, seatsUsed = 18, seatsLimit = 25 } = {}) {
  const r = [];
  if (currentPlan.includes("monthly")) r.push("Switch to Annual to save $72/yr");
  if (apiUsagePct >= 80) r.push("API >80%: consider Enterprise tier");
  if (seatsLimit > 0 && seatsUsed / seatsLimit >= 0.7) r.push("Seats >70%: bundle annual seats");
  return r.length ? r : ["Plan looks optimized"];
}
export function detectPaymentAnomaly({ amount = 0, history = [] }) {
  if (!history.length) return { anomaly: false, zScore: 0 };
  const mean = history.reduce((a, b) => a + b, 0) / history.length;
  const std = Math.sqrt(history.reduce((a, b) => a + (b - mean) ** 2, 0) / history.length) || 1;
  const zScore = Math.round(((amount - mean) / std) * 100) / 100;
  return { anomaly: Math.abs(zScore) >= 2.5, zScore };
}
export async function recoverIntegration({ name = "webhook", attemptFn, maxAttempts = 3 }) {
  for (let i = 1; i <= maxAttempts; i++) {
    try { return { name, recovered: true, attempts: i, result: await attemptFn(i) }; }
    catch (e) { if (i === maxAttempts) return { name, recovered: false, attempts: i, error: e.message }; }
  }
}
