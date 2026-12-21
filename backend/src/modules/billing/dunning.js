const RETRY_DAYS = [1, 3, 7];

export function nextDunningStep({ attempt = 0, failedAt = new Date() }) {
  if (attempt >= RETRY_DAYS.length) {
    return { action: "SUSPEND_SUBSCRIPTION", attempt, nextRetryAt: null, reminderType: "final_suspension" };
  }
  const days = RETRY_DAYS[attempt];
  const nextRetryAt = new Date(new Date(failedAt).getTime() + days * 86400000).toISOString();
  return {
    action: "RETRY_PAYMENT",
    attempt: attempt + 1,
    delayDays: days,
    nextRetryAt,
    reminderType: attempt === RETRY_DAYS.length - 1 ? "urgent_final_warning" : "payment_failed",
  };
}
