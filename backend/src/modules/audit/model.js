import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true, index: true },
    actorId: { type: String, default: "system" },
    actorRole: { type: String, default: "system" },
    targetType: { type: String, default: "project" },
    targetId: { type: String, default: null },
    targetName: { type: String, default: "" },
    requestId: { type: String, default: null },
    metadata: { type: Object, default: {} },
    occurredAt: { type: Date, default: Date.now, index: true },
      ipAddress: { type: String, default: "" },
    userAgent: { type: String, default: "" },
  }, { timestamps: true }
);

export function getAuditLogModel(tenantDb) {
  if (!tenantDb) {
    throw new Error("tenantDb connection is required for AuditLog model");
  }
  return tenantDb.models.AuditLog || tenantDb.model("AuditLog", auditLogSchema);
}
