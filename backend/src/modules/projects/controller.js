import {
  createProjectSchema,
  updateProjectSchema,
  projectIdParamSchema,
} from "./validators.js";
import {
  AppError,
  listProjects,
  createProject,
  updateProject,
  deleteProject,
} from "./service.js";
import { recordAudit } from "../audit/service.js";

function sendSuccess(res, data, status = 200, message = "OK") {
  return res.status(status).json({ success: true, data, message });
}

function sendError(res, err) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      success: false,
      error: { code: err.code, message: err.message },
    });
  }
  if (err?.name === "CastError" || err?.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: err.message },
    });
  }
  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      error: { code: "CONFLICT", message: "Duplicate project record" },
    });
  }
  return res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: err?.message || "Unexpected internal server error",
    },
  });
}

function formatZodError(zodError) {
  const issue = zodError?.issues?.[0];
  if (!issue) return "Invalid request payload";
  const path = issue.path?.length ? `${issue.path.join(".")}: ` : "";
  return `${path}${issue.message}`;
}

function requireTenantDb(req, res) {
  if (!req.tenantDb) {
    res.status(503).json({
      success: false,
      error: {
        code: "SERVICE_UNAVAILABLE",
        message: "Tenant database connection unavailable",
      },
    });
    return false;
  }
  return true;
}

export function createProjectController(deps = {}) {
  const { validateAssignees } = deps;

  return {
    async list(req, res) {
      if (!requireTenantDb(req, res)) return;
      try {
        const projects = await listProjects({
          tenantDb: req.tenantDb,
          query: req.query,
        });
        return sendSuccess(res, projects, 200, "OK");
      } catch (err) {
        return sendError(res, err);
      }
    },

    async create(req, res) {
      if (!requireTenantDb(req, res)) return;
      const parsed = createProjectSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: formatZodError(parsed.error) },
        });
      }

      try {
        const project = await createProject({
          tenantDb: req.tenantDb,
          payload: parsed.data,
          userId: req.user?.id || req.user?._id || null,
          tenantUsers: req.tenantUsers,
          validateAssignees,
        });
        await recordAudit({
          tenantDb: req.tenantDb,
          action: "project.created",
          req,
          targetId: project.id,
          targetName: project.name,
          metadata: { status: project.status, priority: project.priority },
        });
        return sendSuccess(res, project, 201, "Project created");
      } catch (err) {
        return sendError(res, err);
      }
    },

    async update(req, res) {
      if (!requireTenantDb(req, res)) return;
      const paramsParsed = projectIdParamSchema.safeParse(req.params);
      if (!paramsParsed.success) {
        return res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: formatZodError(paramsParsed.error) },
        });
      }

      const bodyParsed = updateProjectSchema.safeParse(req.body);
      if (!bodyParsed.success) {
        return res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: formatZodError(bodyParsed.error) },
        });
      }

      try {
        const project = await updateProject({
          tenantDb: req.tenantDb,
          projectId: paramsParsed.data.id,
          payload: bodyParsed.data,
          tenantUsers: req.tenantUsers,
          validateAssignees,
        });
        await recordAudit({
          tenantDb: req.tenantDb,
          action: "project.updated",
          req,
          targetId: project.id,
          targetName: project.name,
          metadata: bodyParsed.data,
        });
        return sendSuccess(res, project, 200, "Project updated");
      } catch (err) {
        return sendError(res, err);
      }
    },

    async remove(req, res) {
      if (!requireTenantDb(req, res)) return;
      const paramsParsed = projectIdParamSchema.safeParse(req.params);
      if (!paramsParsed.success) {
        return res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: formatZodError(paramsParsed.error) },
        });
      }

      try {
        const result = await deleteProject({
          tenantDb: req.tenantDb,
          projectId: paramsParsed.data.id,
        });
        await recordAudit({
          tenantDb: req.tenantDb,
          action: "project.deleted",
          req,
          targetId: result.id,
          targetName: result.id,
        });
        return sendSuccess(res, result, 200, "Project deleted");
      } catch (err) {
        return sendError(res, err);
      }
    },
  };
}
