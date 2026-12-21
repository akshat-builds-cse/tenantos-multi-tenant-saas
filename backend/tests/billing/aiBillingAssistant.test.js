import test from "node:test";
import assert from "node:assert/strict";
import { answerBillingQuery } from "../../src/modules/billing/aiBillingAssistant.js";

test("answers revenue, failed payments, and expiring tenants queries", () => {
  assert.match(answerBillingQuery("Is month revenue kitna hai?"), /\$3,200/);
  assert.match(answerBillingQuery("Kitne payments failed hue?"), /18/);
  assert.match(answerBillingQuery("Kaunse tenants ka subscription expire hone wala hai?"), /Nova Labs/);
});
