import test from "node:test";
import assert from "node:assert/strict";
import { createIdempotencyGuard } from "../../src/middleware/idempotency.js";

function makeRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
}

test("replays cached response for duplicate Idempotency-Key", () => {
  const mw = createIdempotencyGuard();
  const req = { method: "POST", originalUrl: "/api/billing/checkout", headers: { "x-tenant-id": "acme", "idempotency-key": "k-123" } };

  const res1 = makeRes();
  let calls = 0;
  mw(req, res1, () => { calls++; res1.status(201).json({ ok: true, tx: "tx_1" }); });

  const res2 = makeRes();
  mw(req, res2, () => { calls++; res2.status(201).json({ ok: true, tx: "tx_2" }); });

  assert.equal(calls, 1);
  assert.equal(res2.statusCode, 201);
  assert.equal(res2.body.tx, "tx_1");
  assert.equal(res2.headers["X-Idempotency-Replayed"], "true");
});
