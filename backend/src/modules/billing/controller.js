import { getBillingSummary, setupBilling, processStripeWebhook } from "./service.js";

export function createBillingController(deps = {}) {
  return {
    async getBilling(req, res) {
      if (!req.tenantDb) {
        return res.status(503).json({
          success: false,
          error: {
            code: "SERVICE_UNAVAILABLE",
            message: "Tenant database connection unavailable",
          },
        });
      }

      try {
        const data = await getBillingSummary({
          tenantDb: req.tenantDb,
          month: req.query.month,
        });
        return res.status(200).json({ success: true, data, message: "OK" });
      } catch (err) {
        return res.status(err.status || 500).json({
          success: false,
          error: {
            code: err.code || "INTERNAL_ERROR",
            message: err.message || "Failed to load billing summary",
          },
        });
      }
    },

    async setup(req, res) {
      if (!req.tenantDb) {
        return res.status(503).json({
          success: false,
          error: {
            code: "SERVICE_UNAVAILABLE",
            message: "Tenant database connection unavailable",
          },
        });
      }

      try {
        const data = await setupBilling({
          tenantDb: req.tenantDb,
          tenantId: req.tenant?.id || req.headers["x-tenant-id"] || "alpha",
          email: req.body?.email || req.user?.email || null,
          name: req.body?.name || req.tenant?.name || "TenantOS Workspace",
          adapterOverride: deps.adapterOverride,
        });
        return res.status(200).json({
          success: true,
          data,
          message: "Billing configured",
        });
      } catch (err) {
        return res.status(err.status || 500).json({
          success: false,
          error: {
            code: err.code || "INTERNAL_ERROR",
            message: err.message || "Billing setup failed",
          },
        });
      }
    },

    async webhook(req, res) {
      if (!req.tenantDb) {
        return res.status(503).json({
          success: false,
          error: {
            code: "SERVICE_UNAVAILABLE",
            message: "Tenant database connection unavailable",
          },
        });
      }

      try {
        const data = await processStripeWebhook({
          tenantDb: req.tenantDb,
          rawBody: req.body,
          signatureHeader: req.headers["stripe-signature"],
          adapterOverride: deps.adapterOverride,
        });
        return res.status(200).json({ success: true, data, message: "OK" });
      } catch (err) {
        return res.status(err.status || 400).json({
          success: false,
          error: {
            code: err.code || "VALIDATION_ERROR",
            message: err.message || "Webhook verification failed",
          },
        });
      }
    },
  };
}
