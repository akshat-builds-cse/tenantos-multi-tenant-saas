import crypto from "node:crypto";
import { getUsageEventModel } from "./model.js";

function formatDateParts(date = new Date()) {
  const iso = date.toISOString();
  return {
    month: iso.slice(0, 7),
    day: iso.slice(0, 10),
  };
}

export function trackUsage(req, res, next) {
  res.on("finish", async () => {
    try {
      if (res.statusCode < 200 || res.statusCode >= 300) return;
      if (!req.user || !req.tenantDb) return;

      const UsageEvent = getUsageEventModel(req.tenantDb);
      const now = new Date();
      const { month, day } = formatDateParts(now);

      await UsageEvent.create({
        eventId: crypto.randomUUID(),
        method: req.method,
        path: req.originalUrl || req.url,
        statusCode: res.statusCode,
        userId: String(req.user.id || req.user._id || ""),
        occurredAt: now,
        month,
        day,
        status: "pending",
      });
    } catch (err) {
      // Usage tracking must never break a successful API response
      if (process.env.NODE_ENV !== "test") {
        console.error("Usage tracking failed:", err.message);
      }
    }
  });

  return next();
}
