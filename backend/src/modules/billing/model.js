import mongoose from "mongoose";

const billingAccountSchema = new mongoose.Schema(
  {
    customerId: { type: String, default: null },
    subscriptionId: { type: String, default: null },
    subscriptionItemId: { type: String, default: null },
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
