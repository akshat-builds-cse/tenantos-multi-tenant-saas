export async function sendBillingNotification({ to, type, payload = {} }) {
  const subjects = {
    receipt: `TenantOS Payment Receipt — ${payload.planName || "Subscription"}`,
    payment_failed: "TenantOS Action Required — Payment Failed",
    expiry_warning: "TenantOS Reminder — Subscription Expiring Soon",
  };
  const record = {
    mode: process.env.RESEND_API_KEY ? "live_ready" : "mock",
    to: to || "tenant-admin@example.com",
    type,
    subject: subjects[type] || "TenantOS Billing Update",
    sentAt: new Date().toISOString(),
    payload,
  };
  console.log("[BillingNotifier]", JSON.stringify(record));
  return record;
}
