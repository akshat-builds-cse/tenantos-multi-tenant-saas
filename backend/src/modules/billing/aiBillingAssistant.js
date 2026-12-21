export function answerBillingQuery(query = "", snapshot = {}) {
  const q = String(query).toLowerCase();
  const s = {
    monthlyRevenue: 3200,
    arr: 38400,
    failedPayments: 18,
    pendingPayments: 1,
    activeTenants: 1196,
    suspendedTenants: 54,
    churnRate: "2.4%",
    popularPlan: "Pro Annual",
    expiringTenants: ["Nova Labs (in 3 days)", "Orbit Tech (in 5 days)"],
    ...snapshot,
  };

  if (q.includes("revenue") || q.includes("kamai") || q.includes("mrr") || q.includes("arr")) {
    return `Is month MRR $${s.monthlyRevenue.toLocaleString()} hai (ARR: $${s.arr.toLocaleString()}). Most popular plan: ${s.popularPlan}.`;
  }
  if (q.includes("fail") || q.includes("failed") || q.includes("raka") || q.includes("decline")) {
    return `Abhi ${s.failedPayments} payments failed hain aur ${s.pendingPayments} pending invoice hai. Dunning retry schedule (Day 1 → 3 → 7) active hai.`;
  }
  if (q.includes("expir") || q.includes("khatam") || q.includes("renew")) {
    return `Expiring soon tenants: ${s.expiringTenants.join(", ")}. Renewal reminders queue mein hain.`;
  }
  if (q.includes("tenant") || q.includes("suspend") || q.includes("active")) {
    return `Total ${s.activeTenants} active tenants aur ${s.suspendedTenants} suspended tenants hain (Churn rate: ${s.churnRate}).`;
  }
  return `Main MRR/ARR ($${s.monthlyRevenue.toLocaleString()}/mo), failed payments (${s.failedPayments}), expiring tenants (${s.expiringTenants.length}), ya active/suspended tenants ke baare mein answer de sakta hoon.`;
}
