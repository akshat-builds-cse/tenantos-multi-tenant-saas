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

export async function listAuditLogs(limit = 50, auth = {}) {
  const res = await fetch(`${API_BASE}/api/audit?limit=${limit}`, {
    credentials: "include",
    headers: buildHeaders(auth),
  });
  const json = await res.json();
  if (!res.ok || json.success === false) {
    const code = json?.error?.code ? `[${json.error.code}] ` : "";
    throw new Error(`${code}${json?.error?.message || "Failed to load audit logs"}`);
  }
  return json.data;
}

export async function getSystemHealth() {
  const res = await fetch(`${API_BASE}/api/health`, { credentials: "include" });
  return res.json();
}
