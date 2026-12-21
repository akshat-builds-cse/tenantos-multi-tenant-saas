export function buildReconciliationReport({ dbSuccessCount = 0, stripeSyncedCount = 0, lastSyncAt = null }) {
  const drift = Number(dbSuccessCount) - Number(stripeSyncedCount);
  return {
    dbSuccessCount: Number(dbSuccessCount),
    stripeSyncedCount: Number(stripeSyncedCount),
    pendingToSync: Math.max(0, drift),
    status: drift === 0 ? "IN_SYNC" : "DRIFT_DETECTED",
    lastSyncAt: lastSyncAt || new Date().toISOString(),
  };
}

export function compareEstimatedVsActual({ estimatedRequests = 0, actualRequests = 0, unitPrice = 0.005, baseFee = 29 }) {
  const estimatedBill = Math.round((baseFee + estimatedRequests * unitPrice) * 100) / 100;
  const actualBill = Math.round((baseFee + actualRequests * unitPrice) * 100) / 100;
  return {
    estimatedBill,
    actualBill,
    variance: Math.round((actualBill - estimatedBill) * 100) / 100,
    withinBudget: actualBill <= estimatedBill,
  };
}

export function detectHighUsageTenants(tenants = [], threshold = 8000) {
  return tenants
    .filter((t) => Number(t.requests || 0) >= threshold)
    .sort((a, b) => Number(b.requests || 0) - Number(a.requests || 0));
}
