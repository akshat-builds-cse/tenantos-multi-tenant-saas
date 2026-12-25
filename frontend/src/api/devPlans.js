const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const KEY_STORAGE = "tenantos_dev_key";
const NAME_STORAGE = "tenantos_dev_name";

export function getStoredDevAuth() {
  return {
    devKey: sessionStorage.getItem(KEY_STORAGE) || "",
    devName: sessionStorage.getItem(NAME_STORAGE) || "",
  };
}

export function setStoredDevAuth(devKey, devName) {
  sessionStorage.setItem(KEY_STORAGE, devKey);
  sessionStorage.setItem(NAME_STORAGE, devName);
}

export function clearStoredDevAuth() {
  sessionStorage.removeItem(KEY_STORAGE);
  sessionStorage.removeItem(NAME_STORAGE);
}

function devHeaders(extra = {}) {
  const { devKey, devName } = getStoredDevAuth();
  return {
    "x-dev-key": devKey,
    "x-dev-name": devName || "Developer",
    ...extra,
  };
}

async function parseJson(res) {
  const json = await res.json();
  if (!res.ok || json.success === false) {
    const err = new Error(json?.error?.message || "Request failed");
    err.status = res.status;
    throw err;
  }
  return json.data;
}

export async function verifyDevAccess(devKey, devName) {
  const res = await fetch(`${API_BASE}/api/dev/plans/verify`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "x-dev-key": devKey,
      "x-dev-name": devName || "Developer",
    },
    body: JSON.stringify({}),
  });
  return parseJson(res);
}

export async function fetchDevPlans() {
  const res = await fetch(`${API_BASE}/api/dev/plans`, {
    credentials: "include",
    headers: devHeaders(),
  });
  return parseJson(res);
}

export async function createDevPlan(payload) {
  const res = await fetch(`${API_BASE}/api/dev/plans`, {
    method: "POST",
    credentials: "include",
    headers: devHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function updateDevPlan(id, payload) {
  const res = await fetch(`${API_BASE}/api/dev/plans/${encodeURIComponent(id)}`, {
    method: "PATCH",
    credentials: "include",
    headers: devHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function deleteDevPlan(id) {
  const res = await fetch(`${API_BASE}/api/dev/plans/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
    headers: devHeaders(),
  });
  return parseJson(res);
}

export async function resetDevPlans() {
  const res = await fetch(`${API_BASE}/api/dev/plans/reset`, {
    method: "POST",
    credentials: "include",
    headers: devHeaders(),
  });
  return parseJson(res);
}
