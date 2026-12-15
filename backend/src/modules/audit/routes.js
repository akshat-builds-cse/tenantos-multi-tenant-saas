import { Router } from "express";
import { listAuditLogs } from "./service.js";

const ALLOWED_ROLES = new Set(["owner", "admin"]);

function defaultAuthenticate(req, res, next) {
  if (req.user) return next();
  if (process.env.NODE_ENV !== "production" && req.headers["x-demo-user"]) {
    try {
      req.user = JSON.parse(req.headers["x-demo-user"]);
      return next();
    } catch {
      // fall through
    }
  }
  return res.status(401).json({
    success: false,
    error: { code: "UNAUTHENTICATED", message: "Authentication required" },
  });
}

export function createAuditRouter(deps = {}) {
  const router = Router();
  const authenticate = deps.authenticate || defaultAuthenticate;

  router.get("/", authenticate, async (req, res) => {
    if (!req.tenantDb) {
      return res.status(503).json({
        success: false,
        error: { code: "SERVICE_UNAVAILABLE", message: "Tenant DB unavailable" },
      });
    }
    const role = req.user?.role;
    if (!ALLOWED_ROLES.has(role)) {
      return res.status(403).json({
        success: false,
        error: { code: "PERMISSION_DENIED", message: "Missing permission: audit:read" },
      });
    }

    try {
      const logs = await listAuditLogs({
        tenantDb: req.tenantDb,
        limit: Number(req.query.limit || 50),
      });
      return res.status(200).json({ success: true, data: logs, message: "OK" });
    } catch (err) {
      return res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: err.message },
      });
    }
  });

  return router;
}

export default createAuditRouter();
