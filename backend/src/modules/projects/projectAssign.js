export function assignUserToProject({ project, user }) {
  if (!project?.tenantId || !user?.tenantId) {
    throw new Error("Both project.tenantId and user.tenantId are required");
  }
  if (project.tenantId !== user.tenantId) {
    const err = new Error("Cannot assign user from another tenant");
    err.statusCode = 403;
    err.code = "CROSS_TENANT_ASSIGN_DENIED";
    throw err;
  }
  const existing = Array.isArray(project.assignees) ? project.assignees : [];
  if (existing.includes(user.id)) return project;
  return { ...project, assignees: [...existing, user.id] };
}
