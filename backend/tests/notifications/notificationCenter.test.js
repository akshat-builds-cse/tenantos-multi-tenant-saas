import test from "node:test";
import assert from "node:assert/strict";
import { updatePreferences, dispatchNotification, getInbox } from "../../src/modules/notifications/notificationCenter.js";

test("respects tenant notification preferences and stores in-app alerts", () => {
  updatePreferences("acme", { email: true, sms: true, inApp: true });
  const n = dispatchNotification({ tenantId: "acme", type: "webhook_failure", detail: "502 Bad Gateway" });
  assert.deepEqual(n.channels.sort(), ["email", "inApp", "sms"]);
  assert.equal(getInbox("acme").length, 1);

  updatePreferences("acme", { inApp: false });
  dispatchNotification({ tenantId: "acme", type: "trial_expiry" });
  assert.equal(getInbox("acme").length, 1);
});
