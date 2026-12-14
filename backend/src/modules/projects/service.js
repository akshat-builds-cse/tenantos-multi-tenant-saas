import { getProjectModel, serializeProject } from "./model.js";

export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }
}

export async function validateAssigneesInTenant({
  tenantDb,
  assignedTo = [],
  tenantUsers,
  validateAssignees,
}) {
  if (!Array.isArray(assignedTo) || assignedTo.length === 0) {
    return [];
  }

  const uniqueIds = [...new Set(assignedTo.map(String))];

  if (typeof validateAssignees === "function") {
    const ok = await validateAssignees(uniqueIds, tenantDb);
    if (!ok) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "One or more assignedTo users do not belong to this tenant"
      );
    }
    return uniqueIds;
  }

  // Team integration mode: validate against tenant-scoped User model when M2 is mounted
  if (tenantDb?.models?.User) {
    const found = await tenantDb.models.User.find({
      _id: { $in: uniqueIds },
    })
      .select("_id")
      .lean();

    if (found.length !== uniqueIds.length) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "One or more assignedTo users do not belong to this tenant"
      );
    }
    return uniqueIds;
  }

  // Standalone/test fallback when explicit tenantUsers list is provided
  if (Array.isArray(tenantUsers)) {
    const allowed = new Set(tenantUsers.map((u) => String(u._id || u.id || u)));
    const allMatch = uniqueIds.every((id) => allowed.has(id));
    if (!allMatch) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "One or more assignedTo users do not belong to this tenant"
      );
    }
  }

  return uniqueIds;
}

export async function listProjects({ tenantDb, query = {} }) {
  const Project = getProjectModel(tenantDb);
  const filter = {};

  if (query.status) {
    filter.status = query.status;
  }
  if (query.search && String(query.search).trim()) {
    filter.name = { $regex: String(query.search).trim(), $options: "i" };
  }

  const docs = await Project.find(filter).sort({ createdAt: -1 });
  return docs.map(serializeProject);
}

export async function createProject({
  tenantDb,
  payload,
  userId = null,
  tenantUsers,
  validateAssignees,
}) {
  const Project = getProjectModel(tenantDb);
  const assignedTo = await validateAssigneesInTenant({
    tenantDb,
    assignedTo: payload.assignedTo,
    tenantUsers,
    validateAssignees,
  });

  const created = await Project.create({
    name: payload.name,
    description: payload.description ?? "",
    status: payload.status ?? "planned",
    assignedTo,
    createdBy: userId || payload.createdBy || null,
  });

  return serializeProject(created);
}

export async function updateProject({
  tenantDb,
  projectId,
  payload,
  tenantUsers,
  validateAssignees,
}) {
  const Project = getProjectModel(tenantDb);
  const updates = { ...payload };

  if (Object.prototype.hasOwnProperty.call(updates, "assignedTo")) {
    updates.assignedTo = await validateAssigneesInTenant({
      tenantDb,
      assignedTo: updates.assignedTo,
      tenantUsers,
      validateAssignees,
    });
  }

  const updated = await Project.findByIdAndUpdate(
    projectId,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new AppError(404, "NOT_FOUND", "Project not found");
  }

  return serializeProject(updated);
}

export async function deleteProject({ tenantDb, projectId }) {
  const Project = getProjectModel(tenantDb);
  const deleted = await Project.findByIdAndDelete(projectId);

  if (!deleted) {
    throw new AppError(404, "NOT_FOUND", "Project not found");
  }

  return { id: String(deleted._id), deleted: true };
}
