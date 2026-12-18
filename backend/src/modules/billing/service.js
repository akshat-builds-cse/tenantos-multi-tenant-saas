import { getMonthlyUsage } from "../usage/service.js";
import { getBillingAccountModel, getBillingEventModel } from "./model.js";
import { PLAN_CATALOG, getPlanPrice } from "./plans.js";
import { getStripeAdapter } from "./stripeAdapter.js";

export async function getBillingSummary({ tenantDb, month }) {
  const usage = await getMonthlyUsage({ tenantDb, month });
  const BillingAccount = getBillingAccountModel(tenantDb);
  const account = await BillingAccount.findOne({}).lean();

  const planId = account?.plan || "free";
  const billingCycle = account?.billingCycle || "monthly";
  const planMeta = PLAN_CATALOG[planId] || PLAN_CATALOG.free;
  const currency = account?.currency || process.env.BILLING_CURRENCY || "usd";
  const unitPriceMinor =
    account?.unitPriceMinor ?? Number(process.env.BILLING_UNIT_PRICE_MINOR || 5);
  const estimatedMinor = usage.requestCount * unitPriceMinor;

  const overageCalls = Math.max(0, usage.requestCount - planMeta.includedApiCalls);
  const overageUsd = Number(
    ((overageCalls / 1000) * (planMeta.overageRatePer1k || 0)).toFixed(2)
  );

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
    plan: planId,
    billingCycle,
    subscriptionStatus: account?.subscriptionStatus || "active",
    currentPeriodStart: account?.currentPeriodStart || null,
    currentPeriodEnd: account?.currentPeriodEnd || null,
    autoRenew: account?.autoRenew ?? true,
    paymentMethodLast4: account?.paymentMethodLast4 || "4242",
    includedApiCalls: planMeta.includedApiCalls,
    maxProjects: planMeta.maxProjects,
    overageCalls,
    overageUsd,
    history: (account?.history || []).slice(-10).reverse(),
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

export async function checkoutSubscription({
  tenantDb,
  tenantId,
  email,
  name,
  plan = "pro",
  billingCycle = "monthly",
  paymentMethodLast4 = "4242",
  adapterOverride,
}) {
  if (!PLAN_CATALOG[plan]) {
    const err = new Error("Invalid subscription plan");
    err.status = 400;
    err.code = "VALIDATION_ERROR";
    throw err;
  }

  const cycle = billingCycle === "annual" ? "annual" : "monthly";
  const pricing = getPlanPrice(plan, cycle);
  const BillingAccount = getBillingAccountModel(tenantDb);
  let account = await BillingAccount.findOne({});

  if (!account || !account.customerId) {
    const adapter = adapterOverride || (await getStripeAdapter());
    const customer = await adapter.createCustomer({ tenantId, email, name });
    const sub = await adapter.createMeteredSubscription({ customerId: customer.id });
    account = account || new BillingAccount();
    account.customerId = customer.id;
    account.subscriptionId = sub.id;
    account.subscriptionItemId = sub.subscriptionItemId;
    account.mode = adapter.mode;
  }

  const now = new Date();
  const days = cycle === "annual" ? 365 : 30;
  const periodEnd = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  account.plan = plan;
  account.billingCycle = cycle;
  account.status = "active";
  account.subscriptionStatus = "active";
  account.autoRenew = true;
  account.paymentMethodLast4 = String(paymentMethodLast4 || "4242").slice(-4);
  account.currentPeriodStart = now;
  account.currentPeriodEnd = periodEnd;
  account.history = [
    ...(account.history || []),
    {
      plan,
      billingCycle: cycle,
      amountUsd: pricing.billedTotalUsd,
      eventType: "checkout.session.completed",
      createdAt: now,
    },
  ];
  await account.save();

  return {
    checkoutSessionId: `cs_${account.mode}_${Date.now()}`,
    status: account.status,
    mode: account.mode,
    plan: account.plan,
    billingCycle: account.billingCycle,
    subscriptionStatus: account.subscriptionStatus,
    billedTotalUsd: pricing.billedTotalUsd,
    currentPeriodEnd: account.currentPeriodEnd,
    paymentMethodLast4: account.paymentMethodLast4,
  };
}

export async function cancelSubscription({ tenantDb }) {
  const BillingAccount = getBillingAccountModel(tenantDb);
  const account = await BillingAccount.findOne({});
  if (!account) {
    const err = new Error("No active subscription found");
    err.status = 404;
    err.code = "NOT_FOUND";
    throw err;
  }

  account.autoRenew = false;
  account.subscriptionStatus = "canceled";
  account.history = [
    ...(account.history || []),
    {
      plan: account.plan,
      billingCycle: account.billingCycle,
      amountUsd: 0,
      eventType: "subscription.canceled",
      createdAt: new Date(),
    },
  ];
  await account.save();

  return {
    plan: account.plan,
    billingCycle: account.billingCycle,
    subscriptionStatus: account.subscriptionStatus,
    autoRenew: account.autoRenew,
    currentPeriodEnd: account.currentPeriodEnd,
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

  if (tenantDb) {
    const BillingAccount = getBillingAccountModel(tenantDb);
    if (event.type === "invoice.payment_failed") {
      await BillingAccount.findOneAndUpdate(
        {},
        { $set: { status: "past_due", subscriptionStatus: "grace_period" } }
      );
    } else if (
      event.type === "checkout.session.completed" ||
      event.type === "invoice.paid"
    ) {
      await BillingAccount.findOneAndUpdate(
        {},
        { $set: { status: "active", subscriptionStatus: "active" } }
      );
    }
  }

  return { received: true, deduplicated: false };
}
