const TEMPLATES = {
  welcome: "Welcome to TenantOS! Your workspace is ready.",
  subscription_activated: "Your subscription plan is now active.",
  payment_success: "Payment received successfully.",
  payment_failed: "Payment failed. Please retry or update payment method.",
  invoice_generated: "A new GST invoice has been generated.",
  subscription_expiry: "Your subscription is expiring soon.",
  trial_expiry: "Your free trial ends soon. Upgrade to keep access.",
  api_failure: "Alert: Elevated API error rate detected.",
  webhook_failure: "Alert: Outbound webhook delivery failed.",
  admin_alert: "Admin notice: Security or quota threshold reached.",
};

const prefs = new Map();
const inbox = new Map();

export function getPreferences(tenantId = "alpha") {
  if (!prefs.has(tenantId)) prefs.set(tenantId, { email: true, sms: false, inApp: true });
  return prefs.get(tenantId);
}

export function updatePreferences(tenantId = "alpha", patch = {}) {
  const updated = { ...getPreferences(tenantId), ...patch };
  prefs.set(tenantId, updated);
  return updated;
}

export function dispatchNotification({ tenantId = "alpha", type, detail = "" }) {
  const message = TEMPLATES[type] || "TenantOS system notification.";
  const channels = getPreferences(tenantId);
  const deliveries = Object.entries(channels).filter(([, on]) => on).map(([ch]) => ch);
  const note = { id: `nt_${Date.now()}`, tenantId, type, message, detail, channels: deliveries, read: false, createdAt: new Date().toISOString() };
  if (channels.inApp) {
    const list = inbox.get(tenantId) || [];
    list.unshift(note);
    inbox.set(tenantId, list.slice(0, 50));
  }
  return note;
}

export function getInbox(tenantId = "alpha") {
  return inbox.get(tenantId) || [];
}
