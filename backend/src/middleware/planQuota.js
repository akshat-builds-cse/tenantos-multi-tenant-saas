import { listConfiguredActivePlans as listActivePlans } from "../modules/billing/planConfigStore.js";

export const enforceProjectQuota = ({ countProjects, getTenantPlan }) => {
  return async (req, res, next) => {
    try {
      const tenantId = req.tenantId || req.headers["x-tenant-id"] || req.user?.tenantId;
      if (!tenantId) return next();

      const planId = (await getTenantPlan(tenantId)) || "starter";
      const plan = listActivePlans().find((p) => p.id === planId || p.planId === planId || p.key === planId);
      const maxProjects = plan?.limits?.maxProjects ?? plan?.maxProjects ?? 3;
      if (maxProjects === -1 || maxProjects === Infinity) return next();

      const currentCount = await countProjects(tenantId);
      if (currentCount >= maxProjects) {
        return res.status(402).json({
          success: false,
          code: "PLAN_LIMIT_EXCEEDED",
          message: `Project limit reached (${currentCount}/${maxProjects}) on your ${plan?.name || planId} plan.`,
          meta: { planId, currentCount, maxProjects },
        });
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };
};
