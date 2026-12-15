import { getMonthlyUsage } from "./service.js";

export function createUsageController() {
  return {
    async getUsage(req, res) {
      if (!req.tenantDb) {
        return res.status(503).json({
          success: false,
          error: {
            code: "SERVICE_UNAVAILABLE",
            message: "Tenant database connection unavailable",
          },
        });
      }

      try {
        const data = await getMonthlyUsage({
          tenantDb: req.tenantDb,
          month: req.query.month,
        });
        return res.status(200).json({
          success: true,
          data,
          message: "OK",
        });
      } catch (err) {
        const status = err.status || 500;
        const code = err.code || "INTERNAL_ERROR";
        return res.status(status).json({
          success: false,
          error: { code, message: err.message || "Failed to fetch usage" },
        });
      }
    },
  };
}
