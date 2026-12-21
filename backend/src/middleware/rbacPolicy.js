export const ROLE_PERMISSIONS = {
  super_admin: ["*"],
  tenant_admin: ["projects:*", "billing:*", "integrations:*", "users:*", "audit:read", "tenant:manage"],
  billing_manager: ["billing:*", "audit:read"],
  developer: ["integrations:*", "projects:read", "projects:write", "apikeys:*"],
  viewer: ["projects:read", "billing:read", "audit:read"],
};

const customRoles = new Map();

export function defineCustomRole(roleKey, permissions = []) {
  const key = String(roleKey || "").trim().toLowerCase();
  if (!key) throw new Error("Role key is required");
  customRoles.set(key, permissions);
  return { role: key, permissions };
}

export function hasPermission(role, permission) {
  const key = String(role || "viewer").toLowerCase();
  const perms = ROLE_PERMISSIONS[key] || customRoles.get(key) || [];
  if (perms.includes("*") || perms.includes(permission)) return true;
  const [domain] = permission.split(":");
  return perms.includes(`${domain}:*`);
}

export function requirePermission(permission) {
  return (req, res, next) => {
    const userTenant = req.user?.tenantId || req.headers["x-user-tenant-id"];
    const targetTenant = req.params?.tenantId || req.headers["x-tenant-id"];
    const role = String(req.user?.role || req.headers["x-role"] || "viewer").toLowerCase();

    if (role !== "super_admin" && userTenant && targetTenant && userTenant !== targetTenant) {
      return res.status(403).json({
        success: false,
        code: "CROSS_TENANT_ACCESS_DENIED",
        message: "Access denied: cross-tenant data access is forbidden.",
      });
    }

    if (!hasPermission(role, permission)) {
      return res.status(403).json({
        success: false,
        code: "INSUFFICIENT_PERMISSION",
        message: `Role '${role}' lacks permission '${permission}'.`,
      });
    }
    return next();
  };
}
