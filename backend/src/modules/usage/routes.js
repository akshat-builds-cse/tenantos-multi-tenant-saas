import { Router } from "express";
import { createUsageController } from "./controller.js";

const ROLE_PERMISSIONS = {
  owner: ["billing:read", "billing:manage"],
  admin: ["billing:read", "billing:manage"],
  member: [],
  viewer: [],
};

function defaultAuthenticate(req, res, next) {
  if (req.user) return next();

  if (process.env.NODE_ENV !== "production") {
    const headerUser = req.headers["x-demo-user"];
    if (headerUser) {
      try {
        req.user = JSON.parse(headerUser);
        return next();
      } catch {
        // Ignore malformed header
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

export function createUsageRouter(deps = {}) {
  const router = Router();
  const authenticate = deps.authenticate || defaultAuthenticate;
  const requirePermission = deps.requirePermission || defaultRequirePermission;
  const controller = createUsageController();

  router.get(
    "/",
    authenticate,
    requirePermission("billing:read"),
    controller.getUsage
  );

  return router;
}

export default createUsageRouter();
