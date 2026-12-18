import { getBillingAccountModel } from "../modules/billing/model.js";

export async function enforceSubscription(req, res, next) {
  if (!req.tenantDb) return next();
  // Always allow billing endpoints so suspended tenants can pay/reactivate
  if (req.originalUrl?.startsWith("/api/billing")) return next();

  try {
    const BillingAccount = getBillingAccountModel(req.tenantDb);
    const account = await BillingAccount.findOne({}).lean();
    const status = req.tenant?.status || account?.subscriptionStatus || "active";

    if (status === "suspended") {
      return res.status(402).json({
        success: false,
        error: {
          code: "PAYMENT_REQUIRED",
          message: "Tenant subscription is suspended. Please complete payment to restore access.",
        },
      });
    }

    if (status === "grace_period") {
      res.setHeader(
        "X-Subscription-Warning",
        "Tenant subscription is in grace period. Renew soon to avoid suspension."
      );
    }
  } catch {
    // Non-blocking fallback if billing collection is not yet initialized
  }

  return next();
}
