import test from "node:test";
import assert from "node:assert/strict";
import { signWebhookPayload, verifyWebhookSignature } from "../../src/modules/billing/webhookSecurity.js";

test("accepts valid HMAC-SHA256 webhook signature", () => {
  const payload = JSON.stringify({ event: "checkout.session.completed", tenantId: "acme" });
  const sig = signWebhookPayload(payload, "whsec_test_123");
  assert.equal(verifyWebhookSignature(payload, sig, "whsec_test_123"), true);
});

test("rejects tampered webhook payload or wrong secret", () => {
  const payload = JSON.stringify({ event: "checkout.session.completed", amount: 29 });
  const sig = signWebhookPayload(payload, "whsec_test_123");
  assert.equal(verifyWebhookSignature(payload.replace("29", "0"), sig, "whsec_test_123"), false);
  assert.equal(verifyWebhookSignature(payload, sig, "wrong_secret"), false);
});
