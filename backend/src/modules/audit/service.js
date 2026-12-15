import { getAuditLogModel } from "./model.js";

export async function recordAudit({
  tenantDb,
  action,
  req,
  targetType = "project",
  targetId = null,
  targetName = "",
  metadata = {},
}) {
  try {
    if (!tenantDb || typeof tenantDb.model !== "function" && !tenantDb.models?.AuditLog) {
      return;
    }
    const AuditLog = getAuditLogModel(tenantDb);
    await AuditLog.create({
      action,
      actorId: String(req?.user?.id || req?.user?._id || "anonymous"),
      actorRole: String(req?.user?.role || "unknown"),
      targetType,
      targetId: targetId ? String(targetId) : null,
      targetName: String(targetName || ""),
      requestId: req?.requestId || null,
      metadata,
      occurredAt: new Date(),
    });
  } catch {
    // Audit write must never break primary business operations
  }
}

export async function listAuditLogs({ tenantDb, limit = 50 }) {
  const AuditLog = getAuditLogModel(tenantDb);
  const docs = await AuditLog.find({}).sort({ occurredAt: -1 }).limit(limit).lean();
  return docs.map((d) => ({
    id: String(d._id || `${d.action}_${d.occurredAt}`),
    action: d.action,
    actorId: d.actorId,
    actorRole: d.actorRole,
    targetType: d.targetType,
    targetId: d.targetId,
    targetName: d.targetName,
    requestId: d.requestId,
    metadata: d.metadata || {},
    occurredAt: d.occurredAt,
  }));
}
