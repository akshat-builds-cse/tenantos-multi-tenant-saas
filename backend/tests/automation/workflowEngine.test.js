import test from "node:test";
import assert from "node:assert/strict";
import { runWorkflow } from "../../src/modules/automation/workflowEngine.js";

test("executes enabled workflow steps in order and skips disabled ones", () => {
  const res = runWorkflow({
    trigger: "payment.failed",
    context: { tenantId: "acme" },
    steps: [
      { action: "send_email", enabled: true },
      { action: "retry_payment", enabled: true },
      { action: "send_sms", enabled: false },
      { action: "notify_admin", enabled: true },
    ],
  });
  assert.equal(res.executedCount, 3);
  assert.equal(res.trace[2].status, "SKIPPED");
  assert.equal(res.trace[3].step, "notify_admin");
});
