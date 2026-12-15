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

export async function getUsage(month = "", auth = {}) {
  const qs = month ? `?month=${encodeURIComponent(month)}` : "";
  const res = await fetch(`${API_BASE}/api/usage${qs}`, {
    headers: buildHeaders(auth),
  });
  return handleResponse(res);
}

export async function getBillingSummary(month = "", auth = {}) {
  const qs = month ? `?month=${encodeURIComponent(month)}` : "";
  const res = await fetch(`${API_BASE}/api/billing${qs}`, {
    headers: buildHeaders(auth),
  });
  return handleResponse(res);
}

export async function setupBilling(payload = {}, auth = {}) {
  const res = await fetch(`${API_BASE}/api/billing/setup`, {
    method: "POST",
    headers: buildHeaders(auth),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}
