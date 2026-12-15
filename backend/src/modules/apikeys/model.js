import mongoose from "mongoose";

const apiKeySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    keyPrefix: { type: String, required: true },
    keyHash: { type: String, required: true, unique: true, index: true },
    role: { type: String, enum: ["owner", "admin", "member", "viewer"], default: "member" },
    createdBy: { type: String, default: null },
    lastUsedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export function getApiKeyModel(tenantDb) {
  if (!tenantDb) {
    throw new Error("tenantDb connection is required for ApiKey model");
  }
  return tenantDb.models.ApiKey || tenantDb.model("ApiKey", apiKeySchema);
}
