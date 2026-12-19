const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

function buildHeaders({ tenantId = "alpha", role = "owner", userId = "65a00000000000000000a001", token } = {}) {
  const headers = {
    "Content-Type": "application/json",
    "x-tenant-id": tenantId,
    "x-demo-user": JSON.stringify({ id: userId, role }),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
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

export async function listApiKeys(auth = {}) {
  const res = await fetch(`${API_BASE}/api/keys`, {
    credentials: "include", headers: buildHeaders(auth) });
  return handleResponse(res);
}

export async function createApiKey(payload, auth = {}) {
  const res = await fetch(`${API_BASE}/api/keys`, {
    credentials: "include",
    method: "POST",
    headers: buildHeaders(auth),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function revokeApiKey(id, auth = {}) {
  const res = await fetch(`${API_BASE}/api/keys/${id}`, {
    credentials: "include",
    method: "DELETE",
    headers: buildHeaders(auth),
  });
  return handleResponse(res);
}
