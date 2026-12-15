const buckets = new Map();

export function createTenantRateLimiter({ windowMs = 60_000, max = 120 } = {}) {
  return (req, res, next) => {
    const tenantKey = String(
      req.tenant?.id || req.headers["x-tenant-id"] || req.ip || "default"
    );
    const now = Date.now();
    let entry = buckets.get(tenantKey);

    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(tenantKey, entry);
    }

    entry.count += 1;
    const remaining = Math.max(max - entry.count, 0);

    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Remaining", String(remaining));
    res.setHeader("X-RateLimit-Reset", String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > max) {
      return res.status(429).json({
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: "Too many requests for this tenant. Please retry shortly.",
        },
      });
    }

    return next();
  };
}
