import { startExpiryScheduler } from "./src/jobs/expiryScheduler.js";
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
app.disable("x-powered-by");
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
app.use(cors({
  origin(origin, cb) {
    if (!origin) return cb(null, true);
    if (
      allowedOrigins.includes(origin) ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
      /\.vercel\.app$/.test(origin)
    ) {
      return cb(null, true);
    }
    return cb(null, false);
  },
  credentials: true,
  exposedHeaders: ["X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset", "X-Request-Id", "X-Subscription-Warning"],
}));

app.use((req, res, next) => {
  req.requestId = req.headers["x-request-id"] || crypto.randomUUID();
  res.setHeader("X-Request-Id", req.requestId);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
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

const metrics = { startedAt: new Date().toISOString(), totalRequests: 0, statusCounts: {} };
app.use((req, res, next) => {
  metrics.totalRequests += 1;
  res.on("finish", () => {
    const bucket = `${Math.floor(res.statusCode / 100)}xx`;
    metrics.statusCounts[bucket] = (metrics.statusCounts[bucket] || 0) + 1;
  });
  next();
});

app.get("/api/metrics", (_req, res) => {
  const mem = process.memoryUsage();
  res.json({
    service: "TenantOS Backend",
    startedAt: metrics.startedAt,
    uptimeSec: Math.round(process.uptime()),
    totalRequests: metrics.totalRequests,
    statusCounts: metrics.statusCounts,
    memoryMB: {
      rss: Math.round(mem.rss / 1048576),
      heapUsed: Math.round(mem.heapUsed / 1048576),
    },
  });
});

app.get("/api/docs-ui", (_req, res) => { res.type("html").send("<!doctype html><html><head><title>TenantOS API Docs</title><meta name=viewport content=width=device-width,initial-scale=1><link rel=stylesheet href=https://unpkg.com/swagger-ui-dist@5/swagger-ui.css></head><body><div id=swagger-ui></div><script src=https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js></script><script>SwaggerUIBundle({url:\x27/api/docs\x27,dom_id:\x27#swagger-ui\x27})</script></body></html>"); });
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

let fxCache={ts:0,usdInr:84};
app.get("/api/public/fx",async(_req,res)=>{if(Date.now()-fxCache.ts>3600000){try{const r=await fetch("https://open.er-api.com/v6/latest/USD");const j=await r.json();if(j?.rates?.INR)fxCache={ts:Date.now(),usdInr:Number(j.rates.INR.toFixed(2))};}catch{fxCache.ts=Date.now();}}res.json({success:true,base:"USD",rates:{USD:1,INR:fxCache.usdInr},cachedAt:new Date(fxCache.ts).toISOString()});});
app.get("/api/public/plans", (_req, res) => res.json({ success: true, data: { plans: listActivePlans() }, message: "OK" }));
app.use("/api/platform/billing", attachTenantDb, createBillingRouter());
app.use("/api/projects", attachTenantDb, enforceSubscription, createProjectRouter({ authenticate: authenticateRequest, trackUsage }));
app.use("/api/usage", attachTenantDb, createUsageRouter());
app.use("/api/billing", attachTenantDb, createBillingRouter());
app.use("/api/audit", attachTenantDb, createAuditRouter());
app.use("/api/keys", attachTenantDb, createApiKeyRouter());

const PORT = process.env.PORT || 5000;
const stopExpiryScheduler = startExpiryScheduler({ runCheck: async () => console.log("[ExpiryScheduler] tick ok") });
const server = app.listen(PORT, () => {
  console.log(`TenantOS backend running on port ${PORT}`);
});

const shutdown = (signal) => {
  console.log(`Received ${signal}, shutting down gracefully...`);
  stopExpiryScheduler();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
