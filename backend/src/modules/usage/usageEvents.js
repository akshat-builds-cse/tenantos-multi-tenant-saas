export function buildUsageEvent({ tenantId = "alpha", projectId = "proj_core", method = "GET", endpoint = "/api/projects", status = 200, billingPeriod }) {
  const billable = status >= 200 && status < 300;
  const now = new Date();
  return {
    eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    tenantId,
    projectId,
    method: method.toUpperCase(),
    endpoint,
    timestampUtc: now.toISOString(),
    status,
    billable,
    billingPeriod: billingPeriod || now.toISOString().slice(0, 7),
  };
}

export function forecastMonthlyUsage({ usedSoFar = 0, daysElapsed = 1, daysInMonth = 30 }) {
  const safeDays = Math.max(1, Number(daysElapsed) || 1);
  const dailyAvg = Number(usedSoFar) / safeDays;
  return {
    usedSoFar: Number(usedSoFar),
    dailyAverage: Math.round(dailyAvg),
    projectedMonthEnd: Math.round(dailyAvg * Number(daysInMonth || 30)),
  };
}

export function breakdownByMethod(events = []) {
  const counts = {};
  for (const e of events) {
    if (!e.billable) continue;
    counts[e.method] = (counts[e.method] || 0) + 1;
  }
  return counts;
}
