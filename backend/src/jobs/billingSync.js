import { getUsageEventModel } from "../modules/usage/model.js";
import { getBillingAccountModel } from "../modules/billing/model.js";
import { getStripeAdapter } from "../modules/billing/stripeAdapter.js";

export async function syncPendingUsageForTenant(tenantDb, adapterOverride) {
  const UsageEvent = getUsageEventModel(tenantDb);
  const BillingAccount = getBillingAccountModel(tenantDb);

  const pendingEvents = await UsageEvent.find({ status: "pending" }).lean();
  if (!pendingEvents.length) {
    return { syncedCount: 0, skipped: false };
  }

  const account = await BillingAccount.findOne({}).lean();
  if (!account || account.status !== "active" || !account.subscriptionItemId) {
    return { syncedCount: 0, skipped: true, reason: "Billing not active" };
  }

  const adapter = adapterOverride || (await getStripeAdapter());
  const idempotencyKey = `sync_${pendingEvents.map((e) => e.eventId).slice(0, 5).join("_")}_${pendingEvents.length}`;

  await adapter.reportUsage({
    subscriptionItemId: account.subscriptionItemId,
    quantity: pendingEvents.length,
    idempotencyKey,
  });

  const now = new Date();
  const eventIds = pendingEvents.map((e) => e.eventId);
  await UsageEvent.updateMany(
    { eventId: { $in: eventIds } },
    { $set: { status: "sent", sentAt: now } }
  );

  return { syncedCount: pendingEvents.length, skipped: false };
}

export function startBillingSyncJob({ getTenantDbs, intervalMs = 60_000 } = {}) {
  if (typeof getTenantDbs !== "function") {
    throw new Error("getTenantDbs callback is required");
  }

  const timer = setInterval(async () => {
    try {
      const dbs = await getTenantDbs();
      for (const db of dbs) {
        await syncPendingUsageForTenant(db);
      }
    } catch (err) {
      if (process.env.NODE_ENV !== "test") {
        console.error("Billing sync cycle error:", err.message);
      }
    }
  }, intervalMs);

  timer.unref?.();
  return () => clearInterval(timer);
}
