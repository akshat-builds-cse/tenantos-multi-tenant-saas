import mongoose from "mongoose";

export const PROJECT_STATUSES = ["planned", "in_progress", "done"];
export const PROJECT_PRIORITIES = ["low", "medium", "high", "urgent"];

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: "planned",
      index: true,
    },
    priority: {
      type: String,
      enum: PROJECT_PRIORITIES,
      default: "medium",
      index: true,
    },
    dueDate: { type: Date, default: null },
    tags: [{ type: String, trim: true }],
    assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export function serializeProject(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    name: doc.name,
    description: doc.description || "",
    status: doc.status,
    priority: doc.priority || "medium",
    dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString().slice(0, 10) : null,
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    assignedTo: Array.isArray(doc.assignedTo) ? doc.assignedTo.map(String) : [],
    createdBy: doc.createdBy ? String(doc.createdBy) : null,
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
  };
}

export function getProjectModel(tenantDb) {
  if (!tenantDb) {
    throw new Error("tenantDb connection is required for Project model");
  }
  return tenantDb.models.Project || tenantDb.model("Project", projectSchema);
}
