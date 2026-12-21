const apiLogs = [];
const webhookLogs = [];
const MAX = 100;

export function recordApiLog(entry) {
  apiLogs.unshift({ id: `api_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...entry, timestamp: new Date().toISOString() });
  if (apiLogs.length > MAX) apiLogs.pop();
}

export function getApiLogs(limit = 30) {
  return apiLogs.slice(0, limit);
}

export function recordWebhookLog(entry) {
  webhookLogs.unshift({ id: `wh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...entry, timestamp: new Date().toISOString() });
  if (webhookLogs.length > MAX) webhookLogs.pop();
  return webhookLogs[0];
}

export function getWebhookLogs(limit = 30) {
  return webhookLogs.slice(0, limit);
}

export function getIntegrationHealth(dbStatus = "connected") {
  const lastWh = webhookLogs[0];
  return [
    { id: "payments", name: "Stripe / Dual-Mode Payments", status: process.env.STRIPE_SECRET_KEY ? "Connected" : "Connected (Sandbox)", latencyMs: 42 },
    { id: "email", name: "Email Service (SMTP/Resend)", status: process.env.RESEND_API_KEY ? "Connected" : "Connected (Mock)", latencyMs: 28 },
    { id: "webhooks", name: "Webhook Dispatcher (HMAC)", status: lastWh?.status === "failed" ? "Failed" : "Connected", latencyMs: lastWh?.latencyMs || 64 },
    { id: "third_party", name: "Third-Party CRM/OAuth API", status: "Pending", latencyMs: null },
    { id: "database", name: "MongoDB Atlas", status: dbStatus === "connected" ? "Connected" : "Failed", latencyMs: 12 },
  ];
}
