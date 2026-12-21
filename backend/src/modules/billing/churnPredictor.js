export function predictChurnRisk({ failedPayments = 0, usageDropPct = 0, daysInactive = 0, openTickets = 0 } = {}) {
  const score = Math.min(
    100,
    Math.round(failedPayments * 20 + usageDropPct * 0.5 + daysInactive * 1.2 + openTickets * 8)
  );
  const risk = score >= 65 ? "HIGH" : score >= 35 ? "MEDIUM" : "LOW";
  const offer =
    risk === "HIGH"
      ? "25% off for 3 months + Priority support call"
      : risk === "MEDIUM"
      ? "15% loyalty coupon (TENANT15) + Free usage review"
      : "No discount needed — send value recap email";
  return { score, risk, offer };
}
