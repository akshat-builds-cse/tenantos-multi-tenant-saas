import mongoose from "mongoose";

export const PROJECT_STATUSES = ["planned", "in_progress", "done"];

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, default: "", trim: true, maxlength: 2000 },
    status: { type: String, enum: PROJECT_STATUSES, default: "planned" },
    assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true, versionKey: false }
);

projectSchema.index({ status: 1, createdAt: -1 });
projectSchema.index({ createdBy: 1 });

export function serializeProject(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(obj._id),
    name: obj.name,
    description: obj.description ?? "",
    status: obj.status,
    assignedTo: Array.isArray(obj.assignedTo) ? obj.assignedTo.map(String) : [],
    createdBy: String(obj.createdBy),
    createdAt: obj.createdAt instanceof Date ? obj.createdAt.toISOString() : obj.createdAt,
    updatedAt: obj.updatedAt instanceof Date ? obj.updatedAt.toISOString() : obj.updatedAt
  };
}

export function getProjectModel(tenantDb) {
  if (!tenantDb) throw new Error("Tenant database connection is required for Project model");
  return tenantDb.models.Project || tenantDb.model("Project", projectSchema);
}
