import mongoose from "mongoose";

const usageEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    method: { type: String, required: true },
    path: { type: String, required: true },
    statusCode: { type: Number, required: true },
    userId: { type: String, default: null },
    occurredAt: { type: Date, required: true, default: Date.now },
    month: { type: String, required: true, index: true },
    day: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["pending", "sent"],
      default: "pending",
      index: true,
    },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export function getUsageEventModel(tenantDb) {
  if (!tenantDb) {
    throw new Error("tenantDb connection is required for UsageEvent model");
  }
  return tenantDb.models.UsageEvent || tenantDb.model("UsageEvent", usageEventSchema);
}
