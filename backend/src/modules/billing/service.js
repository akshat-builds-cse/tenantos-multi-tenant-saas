import { getMonthlyUsage } from "../usage/service.js";
import { getBillingAccountModel, getBillingEventModel } from "./model.js";
import { getStripeAdapter } from "./stripeAdapter.js";

export async function getBillingSummary({ tenantDb, month }) {
  const usage = await getMonthlyUsage({ tenantDb, month });
  const BillingAccount = getBillingAccountModel(tenantDb);
  const account = await BillingAccount.findOne({}).lean();

  const currency = account?.currency || process.env.BILLING_CURRENCY || "usd";
  const unitPriceMinor =
    account?.unitPriceMinor ?? Number(process.env.BILLING_UNIT_PRICE_MINOR || 5);
  const estimatedMinor = usage.requestCount * unitPriceMinor;

  return {
    month: usage.month,
    requestCount: usage.requestCount,
    currency,
    unitPriceMinor,
    estimatedMinor,
    status: account?.status || "not_configured",
    mode: account?.mode || (process.env.STRIPE_SECRET_KEY ? "stripe" : "mock"),
    customerId: account?.customerId || null,
    subscriptionId: account?.subscriptionId || null,
  };
}

export async function setupBilling({ tenantDb, tenantId, email, name, adapterOverride }) {
  const BillingAccount = getBillingAccountModel(tenantDb);
  let account = await BillingAccount.findOne({});
  if (account && account.status === "active") {
    return {
      status: account.status,
      mode: account.mode,
      customerId: account.customerId,
      subscriptionId: account.subscriptionId,
    };
  }

  const adapter = adapterOverride || (await getStripeAdapter());
  const customer = await adapter.createCustomer({ tenantId, email, name });
  const sub = await adapter.createMeteredSubscription({ customerId: customer.id });

  if (!account) {
    account = await BillingAccount.create({
      customerId: customer.id,
      subscriptionId: sub.id,
      subscriptionItemId: sub.subscriptionItemId,
      status: "active",
      mode: adapter.mode,
      currency: process.env.BILLING_CURRENCY || "usd",
      unitPriceMinor: Number(process.env.BILLING_UNIT_PRICE_MINOR || 5),
    });
  } else {
    account.customerId = customer.id;
    account.subscriptionId = sub.id;
    account.subscriptionItemId = sub.subscriptionItemId;
    account.status = "active";
    account.mode = adapter.mode;
    await account.save();
  }

  return {
    status: account.status,
    mode: account.mode,
    customerId: account.customerId,
    subscriptionId: account.subscriptionId,
  };
}

export async function processStripeWebhook({
  tenantDb,
  rawBody,
  signatureHeader,
  webhookSecret,
  adapterOverride,
}) {
  const adapter = adapterOverride || (await getStripeAdapter());
  const event = adapter.verifyWebhookSignature(
    rawBody,
    signatureHeader,
    webhookSecret ?? process.env.STRIPE_WEBHOOK_SECRET ?? ""
  );

  const stripeEventId = event?.id;
  if (!stripeEventId) {
    const err = new Error("Webhook event missing id");
    err.status = 400;
    err.code = "VALIDATION_ERROR";
    throw err;
  }

  const BillingEvent = getBillingEventModel(tenantDb);
  const existing = await BillingEvent.findOne({ stripeEventId }).lean();
  if (existing) {
    return { received: true, deduplicated: true };
  }

  await BillingEvent.create({
    stripeEventId,
    type: event.type || "unknown",
    processedAt: new Date(),
    payloadSummary: { objectId: event?.data?.object?.id || null },
  });

  if (event.type === "invoice.payment_failed" && tenantDb) {
    const BillingAccount = getBillingAccountModel(tenantDb);
    await BillingAccount.findOneAndUpdate({}, { $set: { status: "past_due" } });
  }

  return { received: true, deduplicated: false };
}
