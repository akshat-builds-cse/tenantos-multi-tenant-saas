export function isApiKeyExpired(keyRecord, now = new Date()) {
  if (!keyRecord?.expiresAt) return false;
  return new Date(keyRecord.expiresAt).getTime() <= now.getTime();
}

export function detectSuspiciousLogin({ failedAttempts = 0, ipChanged = false, threshold = 5 }) {
  const suspicious = failedAttempts >= threshold || (failedAttempts >= 3 && ipChanged);
  return {
    suspicious,
    severity: failedAttempts >= threshold ? "HIGH" : suspicious ? "MEDIUM" : "LOW",
    action: suspicious ? "TRIGGER_SECURITY_ALERT" : "ALLOW",
    reason: failedAttempts >= threshold ? "BRUTE_FORCE_THRESHOLD" : ipChanged && failedAttempts >= 3 ? "UNUSUAL_IP_AND_FAILURES" : "NORMAL",
  };
}
