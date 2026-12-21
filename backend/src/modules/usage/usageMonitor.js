export function evaluateUsage(metrics = {}) {
  const checks = [
    { key: "api", label: "API Requests", used: Number(metrics.apiUsed || 0), limit: Number(metrics.apiLimit || 10000) },
    { key: "storage", label: "Storage (GB)", used: Number(metrics.storageUsedGb || 0), limit: Number(metrics.storageLimitGb || 50) },
    { key: "users", label: "User Seats", used: Number(metrics.usersUsed || 0), limit: Number(metrics.usersLimit || 25) },
  ];

  const items = checks.map((c) => {
    const pct = c.limit > 0 ? Math.round((c.used / c.limit) * 100) : 0;
    const status = pct >= 100 ? "LIMIT_EXCEEDED" : pct >= 80 ? "WARNING" : "HEALTHY";
    return { ...c, pct, status };
  });

  const alerts = items
    .filter((i) => i.status !== "HEALTHY")
    .map((i) => ({
      key: i.key,
      level: i.status === "LIMIT_EXCEEDED" ? "CRITICAL" : "WARN",
      message: `${i.label} reached ${i.pct}% (${i.used}/${i.limit}).`,
    }));

  return { items, alerts, hasAlert: alerts.length > 0 };
}
