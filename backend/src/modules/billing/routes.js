import { Router } from "express";
import { createBillingController } from "./controller.js";

const ROLE_PERMISSIONS = {
  owner: ["billing:read", "billing:manage"],
  admin: ["billing:read"],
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

export function createBillingRouter(deps = {}) {
  const router = Router();
  const authenticate = deps.authenticate || defaultAuthenticate;
  const requirePermission = deps.requirePermission || defaultRequirePermission;
  const controller = createBillingController({
    adapterOverride: deps.adapterOverride,
  });

  router.get("/plans", controller.getPlans);
  router.get("/", authenticate, requirePermission("billing:read"), controller.getBilling);
  router.post("/setup", authenticate, requirePermission("billing:manage"), controller.setup);
  router.post("/checkout", authenticate, controller.checkout);
  router.post("/cancel", authenticate, requirePermission("billing:manage"), controller.cancel);

  return router;
}

export default createBillingRouter();
