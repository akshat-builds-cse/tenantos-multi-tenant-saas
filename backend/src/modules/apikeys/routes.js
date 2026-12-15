import crypto from "node:crypto";
import { Router } from "express";
import { getApiKeyModel } from "./model.js";
import { recordAudit } from "../audit/service.js";

function hashKey(rawKey) {
  return crypto.createHash("sha256").update(String(rawKey)).digest("hex");
}

function defaultAuthenticate(req, res, next) {
  if (req.user) return next();
  if (process.env.NODE_ENV !== "production" && req.headers["x-demo-user"]) {
    try {
      req.user = JSON.parse(req.headers["x-demo-user"]);
      return next();
    } catch {
      // ignore
    }
  }
  return res.status(401).json({
    success: false,
    error: { code: "UNAUTHENTICATED", message: "Authentication required" },
  });
}

function requireAdmin(req, res, next) {
  const role = req.user?.role;
  if (role !== "owner" && role !== "admin") {
    return res.status(403).json({
      success: false,
      error: { code: "PERMISSION_DENIED", message: "Missing permission: apikeys:manage" },
    });
  }
  return next();
}

export function createApiKeyRouter(deps = {}) {
  const router = Router();
  const authenticate = deps.authenticate || defaultAuthenticate;

  router.get("/", authenticate, requireAdmin, async (req, res) => {
    if (!req.tenantDb) {
      return res.status(503).json({
        success: false,
        error: { code: "SERVICE_UNAVAILABLE", message: "Tenant DB unavailable" },
      });
    }
    const ApiKey = getApiKeyModel(req.tenantDb);
    const docs = await ApiKey.find({}).sort({ createdAt: -1 }).lean();
    const data = docs.map((d) => ({
      id: String(d._id),
      name: d.name,
      keyPrefix: d.keyPrefix,
      role: d.role,
      lastUsedAt: d.lastUsedAt || null,
      revokedAt: d.revokedAt || null,
      createdAt: d.createdAt || null,
    }));
    return res.status(200).json({ success: true, data, message: "OK" });
  });

  router.post("/", authenticate, requireAdmin, async (req, res) => {
    if (!req.tenantDb) {
      return res.status(503).json({
        success: false,
        error: { code: "SERVICE_UNAVAILABLE", message: "Tenant DB unavailable" },
      });
    }
    const name = String(req.body?.name || "").trim();
    const role = ["owner", "admin", "member", "viewer"].includes(req.body?.role)
      ? req.body.role
      : "member";

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Key name must be at least 2 characters" },
      });
    }

    const rawKey = `tos_live_${crypto.randomBytes(18).toString("hex")}`;
    const keyPrefix = `${rawKey.slice(0, 14)}...${rawKey.slice(-4)}`;
    const keyHash = hashKey(rawKey);

    const ApiKey = getApiKeyModel(req.tenantDb);
    const created = await ApiKey.create({
      name,
      keyPrefix,
      keyHash,
      role,
      createdBy: String(req.user?.id || req.user?._id || "owner"),
    });

    await recordAudit({
      tenantDb: req.tenantDb,
      action: "apikey.created",
      req,
      targetType: "apikey",
      targetId: String(created._id),
      targetName: name,
      metadata: { role, keyPrefix },
    });

    return res.status(201).json({
      success: true,
      data: {
        id: String(created._id),
        name: created.name,
        keyPrefix: created.keyPrefix,
        role: created.role,
        plaintextKey: rawKey,
      },
      message: "API key created (save plaintextKey now; it will not be shown again)",
    });
  });

  router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
    if (!req.tenantDb) {
      return res.status(503).json({
        success: false,
        error: { code: "SERVICE_UNAVAILABLE", message: "Tenant DB unavailable" },
      });
    }
    const ApiKey = getApiKeyModel(req.tenantDb);
    const updated = await ApiKey.findByIdAndUpdate(
      req.params.id,
      { $set: { revokedAt: new Date() } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "API key not found" },
      });
    }

    await recordAudit({
      tenantDb: req.tenantDb,
      action: "apikey.revoked",
      req,
      targetType: "apikey",
      targetId: String(updated._id),
      targetName: updated.name,
    });

    return res.status(200).json({
      success: true,
      data: { id: String(updated._id), revoked: true },
      message: "API key revoked",
    });
  });

  return router;
}

export default createApiKeyRouter();
