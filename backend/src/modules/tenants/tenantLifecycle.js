const tenantState = new Map();

export function getTenantProfile(tenantId) {
  const id = String(tenantId || "alpha").toLowerCase();
  if (!tenantState.has(id)) {
    tenantState.set(id, {
      tenantId: id,
      name: id === "alpha" ? "Alpha Corp" : `${id.toUpperCase()} Workspace`,
      subdomain: `${id}.tenantos.app`,
      customDomain: null,
      status: "active",
      branding: { primaryColor: "#10b981", logoText: "T", theme: "obsidian" },
      limits: { maxProjects: 10, maxMembers: 25, rateLimitPerMin: 120 },
      updatedAt: new Date().toISOString(),
    });
  }
  return tenantState.get(id);
}

export function updateTenantStatus(tenantId, status, reason = "") {
  const allowed = ["active", "suspended", "deactivated", "trial"];
  if (!allowed.includes(status)) throw new Error(`Invalid status: ${status}`);
  const profile = getTenantProfile(tenantId);
  const updated = { ...profile, status, statusReason: reason, updatedAt: new Date().toISOString() };
  tenantState.set(profile.tenantId, updated);
  return updated;
}

export function updateTenantBranding(tenantId, patch = {}) {
  const profile = getTenantProfile(tenantId);
  const updated = {
    ...profile,
    customDomain: patch.customDomain ?? profile.customDomain,
    branding: { ...profile.branding, ...(patch.branding || {}) },
    limits: { ...profile.limits, ...(patch.limits || {}) },
    updatedAt: new Date().toISOString(),
  };
  tenantState.set(profile.tenantId, updated);
  return updated;
}

export function buildTenantExport(tenantId, extras = {}) {
  return {
    exportedAt: new Date().toISOString(),
    format: "tenantos.export.v1",
    tenant: getTenantProfile(tenantId),
    ...extras,
  };
}
