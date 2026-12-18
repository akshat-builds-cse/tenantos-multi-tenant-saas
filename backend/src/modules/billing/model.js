import mongoose from "mongoose";

const billingHistorySchema = new mongoose.Schema(
  {
    plan: { type: String, default: "free" },
    billingCycle: { type: String, enum: ["monthly", "annual"], default: "monthly" },
    amountUsd: { type: Number, default: 0 },
    eventType: { type: String, default: "subscription.updated" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const billingAccountSchema = new mongoose.Schema(
  {
    customerId: { type: String, default: null },
    subscriptionId: { type: String, default: null },
    subscriptionItemId: { type: String, default: null },
    plan: {
      type: String,
      enum: ["free", "pro", "enterprise"],
      default: "free",
    },
    billingCycle: {
      type: String,
      enum: ["monthly", "annual"],
      default: "monthly",
    },
    subscriptionStatus: {
      type: String,
      enum: ["active", "grace_period", "suspended", "canceled"],
      default: "active",
    },
    currentPeriodStart: { type: Date, default: Date.now },
    currentPeriodEnd: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    gracePeriodDays: { type: Number, default: 7 },
    autoRenew: { type: Boolean, default: true },
    paymentMethodLast4: { type: String, default: "4242" },
    status: {
      type: String,
      enum: ["not_configured", "active", "past_due"],
      default: "not_configured",
    },
    mode: {
      type: String,
      enum: ["mock", "stripe"],
      default: "mock",
    },
    currency: { type: String, default: "usd" },
    unitPriceMinor: { type: Number, default: 5 },
    history: { type: [billingHistorySchema], default: [] },
  },
  { timestamps: true }
);

const billingEventSchema = new mongoose.Schema(
  {
    stripeEventId: { type: String, required: true, unique: true, index: true },
    type: { type: String, required: true },
    processedAt: { type: Date, required: true, default: Date.now },
    payloadSummary: { type: Object, default: {} },
  },
  { timestamps: true }
);

export function getBillingAccountModel(tenantDb) {
  if (!tenantDb) {
    throw new Error("tenantDb connection is required for BillingAccount model");
  }
  return (
    tenantDb.models.BillingAccount ||
    tenantDb.model("BillingAccount", billingAccountSchema)
  );
}

export function getBillingEventModel(tenantDb) {
  if (!tenantDb) {
    throw new Error("tenantDb connection is required for BillingEvent model");
  }
  return (
    tenantDb.models.BillingEvent ||
    tenantDb.model("BillingEvent", billingEventSchema)
  );
}
