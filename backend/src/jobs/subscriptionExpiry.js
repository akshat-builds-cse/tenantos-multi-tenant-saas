import { getBillingAccountModel } from "../modules/billing/model.js";

export async function evaluateTenantSubscriptionExpiry(tenantDb, now = new Date()) {
  if (!tenantDb) return { checked: false };
  const BillingAccount = getBillingAccountModel(tenantDb);
  const account = await BillingAccount.findOne({});
  if (!account || !account.currentPeriodEnd || account.plan === "free") {
    return { checked: true, status: account?.subscriptionStatus || "active" };
  }

  const endMs = new Date(account.currentPeriodEnd).getTime();
  const graceMs = (account.gracePeriodDays ?? 7) * 24 * 60 * 60 * 1000;
  const nowMs = now.getTime();

  if (nowMs > endMs + graceMs) {
    account.subscriptionStatus = "suspended";
    await account.save();
  } else if (nowMs > endMs && account.subscriptionStatus === "active") {
    account.subscriptionStatus = "grace_period";
    await account.save();
  }

  return { checked: true, status: account.subscriptionStatus };
}
