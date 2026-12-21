const store = new Map();

export function createIdempotencyGuard({ ttlMs = 24 * 60 * 60 * 1000 } = {}) {
  return (req, res, next) => {
    if (!["POST", "PUT", "PATCH"].includes(req.method)) return next();
    const key = String(req.headers["idempotency-key"] || "").trim();
    if (!key) return next();

    const scopedKey = `${req.headers["x-tenant-id"] || "default"}:${req.originalUrl}:${key}`;
    const cached = store.get(scopedKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader("X-Idempotency-Replayed", "true");
      return res.status(cached.statusCode).json(cached.body);
    }

    const origJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode < 500) {
        store.set(scopedKey, { statusCode: res.statusCode, body, expiresAt: Date.now() + ttlMs });
      }
      return origJson(body);
    };
    return next();
  };
}
