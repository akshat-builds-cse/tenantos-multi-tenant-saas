import crypto from "crypto";
import express from "express";
import {
  ensurePlansHydrated,
  listAllConfiguredPlans,
  createConfiguredPlan,
  updateConfiguredPlan,
  deleteConfiguredPlan,
  resetConfiguredPlans,
  recordPlanAuditChange,
  getPlanChangeLog,
  getPlanStorageMode,
} from "./planConfigStore.js";

function getExpectedDevKey() {
  return process.env.DEV_ADMIN_KEY || "tenantos-dev-2026";
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function requireDevKey(req, res, next) {
  const provided = req.headers["x-dev-key"] || req.body?.devKey || "";
  if (!safeEqual(provided, getExpectedDevKey())) {
    return res.status(401).json({
      success: false,
      error: { code: "DEV_UNAUTHORIZED", message: "Invalid or missing Developer Access Key" },
    });
  }
  req.devName = String(req.headers["x-dev-name"] || "Developer").trim().slice(0, 40) || "Developer";
  return next();
}

export function createPlanConfigRouter() {
  const router = express.Router();

  router.post("/verify", requireDevKey, async (req, res) => {
    await ensurePlansHydrated();
    return res.json({
      success: true,
      data: { verified: true, devName: req.devName, storage: getPlanStorageMode() },
      message: "Developer access verified",
    });
  });

  router.get("/", requireDevKey, async (_req, res) => {
    await ensurePlansHydrated();
    const plans = listAllConfiguredPlans();
    const activeCount = plans.filter((p) => p.active !== false).length;
    const paidPlans = plans.filter((p) => p.monthlyPriceUsd > 0);
    const avgMonthlyUsd = paidPlans.length
      ? Number((paidPlans.reduce((s, p) => s + p.monthlyPriceUsd, 0) / paidPlans.length).toFixed(2))
      : 0;
    res.json({
      success: true,
      data: {
        plans,
        changeLog: getPlanChangeLog(),
        storage: getPlanStorageMode(),
        summary: {
          totalPlans: plans.length,
          activePlans: activeCount,
          hiddenPlans: plans.length - activeCount,
          avgMonthlyUsd,
        },
      },
      message: "OK",
    });
  });

  router.post("/", requireDevKey, async (req, res) => {
    try {
      await ensurePlansHydrated();
      const plan = createConfiguredPlan(req.body || {});
      await recordPlanAuditChange(req.devName, "CREATED", plan.id, `$${plan.monthlyPriceUsd}/mo • ${plan.apiCallLimit.toLocaleString()} calls`);
      return res.status(201).json({ success: true, data: { plan, changeLog: getPlanChangeLog(), storage: getPlanStorageMode() }, message: "Plan created" });
    } catch (err) {
      return res.status(400).json({ success: false, error: { code: "INVALID_PLAN", message: err.message } });
    }
  });

  router.patch("/:id", requireDevKey, async (req, res) => {
    try {
      await ensurePlansHydrated();
      const plan = updateConfiguredPlan(req.params.id, req.body || {});
      await recordPlanAuditChange(req.devName, "UPDATED", plan.id, `$${plan.monthlyPriceUsd}/mo • ${plan.active ? "Active" : "Hidden"}`);
      return res.json({ success: true, data: { plan, changeLog: getPlanChangeLog(), storage: getPlanStorageMode() }, message: "Plan updated" });
    } catch (err) {
      return res.status(400).json({ success: false, error: { code: "UPDATE_FAILED", message: err.message } });
    }
  });

  router.delete("/:id", requireDevKey, async (req, res) => {
    try {
      await ensurePlansHydrated();
      const result = deleteConfiguredPlan(req.params.id);
      await recordPlanAuditChange(req.devName, "DELETED", result.deletedId, "Removed custom plan");
      return res.json({ success: true, data: { ...result, changeLog: getPlanChangeLog(), storage: getPlanStorageMode() }, message: "Plan deleted" });
    } catch (err) {
      return res.status(400).json({ success: false, error: { code: "DELETE_FAILED", message: err.message } });
    }
  });

  router.post("/reset", requireDevKey, async (req, res) => {
    await ensurePlansHydrated();
    const plans = resetConfiguredPlans();
    await recordPlanAuditChange(req.devName, "RESET", "all", "Restored default Starter / Pro / Enterprise plans");
    return res.json({ success: true, data: { plans, changeLog: getPlanChangeLog(), storage: getPlanStorageMode() }, message: "Plans reset to defaults" });
  });

  return router;
}
