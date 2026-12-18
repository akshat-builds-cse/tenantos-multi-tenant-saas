import crypto from "node:crypto";
import { getApiKeyModel } from "./model.js";

function hashKey(rawKey) {
  return crypto.createHash("sha256").update(String(rawKey)).digest("hex");
}

export async function authenticateRequest(req, res, next) {
  if (req.user) return next();

  const rawApiKey = req.headers["x-api-key"];
  if (rawApiKey) {
    if (!req.tenantDb) {
      return res.status(503).json({
        success: false,
        error: { code: "SERVICE_UNAVAILABLE", message: "Tenant DB unavailable" },
      });
    }

    try {
      const ApiKey = getApiKeyModel(req.tenantDb);
      const keyDoc = await ApiKey.findOne({
        keyHash: hashKey(rawApiKey),
        revokedAt: null,
      });

      if (!keyDoc) {
        return res.status(401).json({
          success: false,
          error: { code: "UNAUTHENTICATED", message: "Invalid or revoked API key" },
        });
      }

      keyDoc.lastUsedAt = new Date();
      await keyDoc.save?.().catch(() => {});

      req.user = {
        id: String(keyDoc._id),
        role: keyDoc.role,
        viaApiKey: true,
        keyPrefix: keyDoc.keyPrefix,
      };
      return next();
    } catch (err) {
      return res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: err.message },
      });
    }
  }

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
