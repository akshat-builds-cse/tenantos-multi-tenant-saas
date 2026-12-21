import test from "node:test";
import assert from "node:assert/strict";
import { isApiKeyExpired, detectSuspiciousLogin } from "../../src/modules/audit/securityChecks.js";

test("detects expired API keys accurately", () => {
  assert.equal(isApiKeyExpired({ expiresAt: "2020-01-01T00:00:00Z" }), true);
  assert.equal(isApiKeyExpired({ expiresAt: "2030-01-01T00:00:00Z" }), false);
  assert.equal(isApiKeyExpired({}), false);
});

test("flags suspicious login attempts", () => {
  assert.equal(detectSuspiciousLogin({ failedAttempts: 5 }).severity, "HIGH");
  assert.equal(detectSuspiciousLogin({ failedAttempts: 3, ipChanged: true }).severity, "MEDIUM");
  assert.equal(detectSuspiciousLogin({ failedAttempts: 1 }).suspicious, false);
});
