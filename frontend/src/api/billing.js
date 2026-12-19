const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

function buildHeaders({ tenantId = "alpha", role = "owner", userId = "65a00000000000000000a001", token } = {}) {
  const headers = {
    "Content-Type": "application/json",
    "x-tenant-id": tenantId,
    "x-demo-user": JSON.stringify({ id: userId, role }),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse(res) {
  const json = await res.json();
  if (!res.ok || json.success === false) {
    const code = json?.error?.code ? `[${json.error.code}] ` : "";
    throw new Error(`${code}${json?.error?.message || "Request failed"}`);
  }
  return json.data;
}

export async function getPublicPlans() {
  const res = await fetch(`${API_BASE}/api/public/plans`, { credentials: "include" });
  return handleResponse(res);
}

export async function getUsage(month = "", auth = {}) {
  const qs = month ? `?month=${encodeURIComponent(month)}` : "";
  const res = await fetch(`${API_BASE}/api/usage${qs}`, {
    credentials: "include",
    headers: buildHeaders(auth),
  });
  return handleResponse(res);
}

export async function getBillingSummary(month = "", auth = {}) {
  const qs = month ? `?month=${encodeURIComponent(month)}` : "";
  const res = await fetch(`${API_BASE}/api/billing${qs}`, {
    credentials: "include",
    headers: buildHeaders(auth),
  });
  return handleResponse(res);
}

export async function setupBilling(payload = {}, auth = {}) {
  const res = await fetch(`${API_BASE}/api/billing/setup`, {
    credentials: "include",
    method: "POST",
    headers: buildHeaders(auth),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function checkoutSubscription(payload = {}, auth = {}) {
  const res = await fetch(`${API_BASE}/api/billing/checkout`, {
    credentials: "include",
    method: "POST",
    headers: buildHeaders(auth),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function cancelSubscription(auth = {}) {
  const res = await fetch(`${API_BASE}/api/billing/cancel`, {
    credentials: "include",
    method: "POST",
    headers: buildHeaders(auth),
  });
  return handleResponse(res);
}

export async function simulateWebhook(eventId, type = "invoice.paid", auth = {}) {
  const res = await fetch(`${API_BASE}/api/billing/webhook`, {
    credentials: "include",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-tenant-id": auth.tenantId || "alpha",
      "stripe-signature": "v1=demo_local_signature",
    },
    body: JSON.stringify({
      id: eventId,
      type,
      data: { object: { id: `in_${eventId}` } },
    }),
  });
  return handleResponse(res);
}
