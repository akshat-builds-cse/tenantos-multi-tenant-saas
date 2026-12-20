export function startExpiryScheduler({ runCheck, intervalMs = 24 * 60 * 60 * 1000 }) {
  const safeRun = async () => {
    try {
      await runCheck();
    } catch (err) {
      console.error("[ExpiryScheduler] check failed:", err.message);
    }
  };
  const timer = setInterval(safeRun, intervalMs);
  if (typeof timer.unref === "function") timer.unref();
  console.log(`[ExpiryScheduler] armed (interval=${Math.round(intervalMs / 60000)}m)`);
  return () => clearInterval(timer);
}
