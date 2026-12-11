import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subdomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    dbUri: { type: String, required: true },
    branding: {
      primaryColor: { type: String, default: "#2563eb" },
      logoUrl: { type: String, default: "" }
    },
    plan: { type: String, enum: ["free", "pro", "enterprise"], default: "free" },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const getTenantModel = (masterConn) => {
  return masterConn.models.Tenant || masterConn.model("Tenant", tenantSchema);
};
