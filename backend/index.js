import crypto from "node:crypto";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectMasterDb } from "./config/masterDb.js";
import { getTenantModel } from "./models/Tenant.js";
import { tenantResolver } from "./middleware/tenantResolver.js";
import { createTenantRateLimiter } from "./src/middleware/rateLimiter.js";
import { createProjectRouter } from "./src/modules/projects/routes.js";
import { trackUsage } from "./src/modules/usage/middleware.js";
import { createUsageRouter } from "./src/modules/usage/routes.js";
import { createBillingRouter } from "./src/modules/billing/routes.js";
import { createBillingController } from "./src/modules/billing/controller.js";
import { enforceSubscription } from "./src/middleware/subscription.js";
import { listActivePlans } from "./src/modules/billing/plans.js";
import { createAuditRouter } from "./src/modules/audit/routes.js";
import { createApiKeyRouter } from "./src/modules/apikeys/routes.js";
import { authenticateRequest } from "./src/modules/apikeys/authMiddleware.js";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const openapiSpec = require("./src/docs/openapi.json");

dotenv.config();

const app = express();
app.use(cors({ exposedHeaders: ["X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset", "X-Request-Id", "X-Subscription-Warning"] }));

app.use((req, res, next) => {
  req.requestId = req.headers["x-request-id"] || crypto.randomUUID();
  res.setHeader("X-Request-Id", req.requestId);
  next();
});

async function attachTenantDb(req, res, next) {
  if (req.tenantDb) return next();

  if (req.headers["x-tenant-subdomain"]) {
    return tenantResolver(req, res, next);
  }

  if (process.env.NODE_ENV !== "production") {
    try {
      const raw = String(req.headers["x-tenant-id"] || "alpha");
      const slug = raw.replace(/[^a-zA-Z0-9_-]/g, "") || "alpha";
      const masterConn = await connectMasterDb();
      req.tenantDb = masterConn.useDb(`tenantos_demo_${slug}`, { useCache: true });
      return next();
    } catch (err) {
      return res.status(503).json({
        success: false,
        error: { code: "SERVICE_UNAVAILABLE", message: err.message },
      });
    }
  }

  return tenantResolver(req, res, next);
}

const billingController = createBillingController();
app.post(
  "/api/billing/webhook",
  express.raw({ type: "application/json" }),
  attachTenantDb,
  billingController.webhook
);

app.use(express.json());
app.use("/api", createTenantRateLimiter({ max: 120, windowMs: 60_000 }));

app.get("/api/docs", (_req, res) => res.json(openapiSpec));

app.get("/api/health", async (req, res) => {
  let dbStatus = "connected";
  const t0 = Date.now();
  try {
    await connectMasterDb();
  } catch {
    dbStatus = "degraded";
  }
  res.json({
    status: "ok",
    service: "TenantOS Backend",
    dbStatus,
    latencyMs: Date.now() - t0,
    requestId: req.requestId,
  });
});

app.post("/api/tenants", async (req, res) => {
  try {
    const { name, subdomain, dbUri, branding } = req.body;
    const masterConn = await connectMasterDb();
    const Tenant = getTenantModel(masterConn);
    const tenant = await Tenant.create({ name, subdomain, dbUri, branding });
    res.status(201).json(tenant);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/tenant/config", tenantResolver, (req, res) => {
  const { name, subdomain, branding, plan } = req.tenant;
  res.json({ name, subdomain, branding, plan });
});

app.get("/api/public/plans", (_req, res) => res.json({ success: true, data: { plans: listActivePlans() }, message: "OK" }));
app.use("/api/platform/billing", attachTenantDb, createBillingRouter());
app.use("/api/projects", attachTenantDb, enforceSubscription, createProjectRouter({ authenticate: authenticateRequest, trackUsage }));
app.use("/api/usage", attachTenantDb, createUsageRouter());
app.use("/api/billing", attachTenantDb, createBillingRouter());
app.use("/api/audit", attachTenantDb, createAuditRouter());
app.use("/api/keys", attachTenantDb, createApiKeyRouter());

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`TenantOS backend running on port ${PORT}`);
});
