import { getUsageEventModel } from "./model.js";

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export function isValidMonth(month) {
  return typeof month === "string" && MONTH_REGEX.test(month);
}

export async function getMonthlyUsage({ tenantDb, month }) {
  const targetMonth = month || getCurrentMonth();
  if (!isValidMonth(targetMonth)) {
    const err = new Error("Invalid month format. Expected YYYY-MM");
    err.status = 400;
    err.code = "VALIDATION_ERROR";
    throw err;
  }

  const UsageEvent = getUsageEventModel(tenantDb);
  const events = await UsageEvent.find({ month: targetMonth }).lean();

  const dailyMap = new Map();
  for (const ev of events) {
    const day = ev.day || new Date(ev.occurredAt).toISOString().slice(0, 10);
    dailyMap.set(day, (dailyMap.get(day) || 0) + 1);
  }

  const daily = [...dailyMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));

  return {
    month: targetMonth,
    requestCount: events.length,
    daily,
  };
}
