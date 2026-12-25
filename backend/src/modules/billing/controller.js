import {
  getBillingSummary,
  setupBilling,
  checkoutSubscription,
  cancelSubscription,
  processStripeWebhook,
} from "./service.js";
import { listConfiguredActivePlans as listActivePlans } from "./planConfigStore.js";

export function createBillingController(deps = {}) {
  return {
    async getPlans(_req, res) {
      return res.status(200).json({
        success: true,
        data: { plans: listActivePlans() },
        message: "OK",
      });
    },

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

    async checkout(req, res) {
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
        const data = await checkoutSubscription({
          tenantDb: req.tenantDb,
          tenantId: req.tenant?.id || req.headers["x-tenant-id"] || "alpha",
          email: req.body?.email || req.user?.email || null,
          name: req.body?.name || req.tenant?.name || "TenantOS Workspace",
          plan: req.body?.plan || "pro",
          billingCycle: req.body?.billingCycle || "monthly",
          paymentMethodLast4: req.body?.paymentMethodLast4 || "4242",
          adapterOverride: deps.adapterOverride,
        });
        return res.status(200).json({
          success: true,
          data,
          message: "Subscription checkout completed",
        });
      } catch (err) {
        return res.status(err.status || 500).json({
          success: false,
          error: {
            code: err.code || "INTERNAL_ERROR",
            message: err.message || "Checkout failed",
          },
        });
      }
    },

    async cancel(req, res) {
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
        const data = await cancelSubscription({ tenantDb: req.tenantDb });
        return res.status(200).json({
          success: true,
          data,
          message: "Subscription auto-renew canceled",
        });
      } catch (err) {
        return res.status(err.status || 500).json({
          success: false,
          error: {
            code: err.code || "INTERNAL_ERROR",
            message: err.message || "Cancel failed",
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
