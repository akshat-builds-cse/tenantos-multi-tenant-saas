import { Router } from "express";
import { createProjectController } from "./controller.js";

const ROLE_PERMISSIONS = {
  owner: ["projects:read", "projects:create", "projects:update", "projects:delete"],
  admin: ["projects:read", "projects:create", "projects:update", "projects:delete"],
  member: ["projects:read", "projects:create", "projects:update"],
  viewer: ["projects:read"],
};

function defaultAuthenticate(req, res, next) {
  if (req.user) return next();

  // Standalone local/test fallback when M2 auth middleware is not yet mounted
  if (process.env.NODE_ENV !== "production") {
    const headerUser = req.headers["x-demo-user"];
    if (headerUser) {
      try {
        req.user = JSON.parse(headerUser);
        return next();
      } catch {
        // Ignore malformed header and fall through to 401
      }
    }
  }

  return res.status(401).json({
    success: false,
    error: { code: "UNAUTHENTICATED", message: "Authentication required" },
  });
}

function defaultRequirePermission(permission) {
  return (req, res, next) => {
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHENTICATED", message: "Authentication required" },
      });
    }

    const perms = Array.isArray(user.permissions)
      ? user.permissions
      : ROLE_PERMISSIONS[user.role] || [];

    if (!perms.includes(permission)) {
      return res.status(403).json({
        success: false,
        error: {
          code: "PERMISSION_DENIED",
          message: `Missing permission: ${permission}`,
        },
      });
    }

    return next();
  };
}

function noopUsage(_req, _res, next) {
  return next();
}

export function createProjectRouter(deps = {}) {
  const router = Router();
  const authenticate = deps.authenticate || defaultAuthenticate;
  const requirePermission = deps.requirePermission || defaultRequirePermission;
  const trackUsage = deps.trackUsage || noopUsage;
  const controller = createProjectController({
    validateAssignees: deps.validateAssignees,
  });

  router.get(
    "/",
    authenticate,
    requirePermission("projects:read"),
    trackUsage,
    controller.list
  );
  router.post(
    "/",
    authenticate,
    requirePermission("projects:create"),
    trackUsage,
    controller.create
  );
  router.patch(
    "/:id",
    authenticate,
    requirePermission("projects:update"),
    trackUsage,
    controller.update
  );
  router.delete(
    "/:id",
    authenticate,
    requirePermission("projects:delete"),
    trackUsage,
    controller.remove
  );

  return router;
}

export default createProjectRouter();
