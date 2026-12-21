import test from "node:test";
import assert from "node:assert/strict";
import { calculateGst } from "../../src/modules/billing/taxEngine.js";
import { nextDunningStep } from "../../src/modules/billing/dunning.js";

test("splits 18% GST into CGST/SGST for intra-state and IGST for inter-state", () => {
  const intra = calculateGst({ amount: 1000, sellerState: "KA", buyerState: "KA" });
  assert.equal(intra.cgst, 90);
  assert.equal(intra.sgst, 90);
  assert.equal(intra.igst, 0);
  assert.equal(intra.grandTotal, 1180);

  const inter = calculateGst({ amount: 1000, sellerState: "KA", buyerState: "MH" });
  assert.equal(inter.igst, 180);
  assert.equal(inter.cgst, 0);
});

test("schedules 1d -> 3d -> 7d dunning retries then suspends", () => {
  assert.equal(nextDunningStep({ attempt: 0 }).delayDays, 1);
  assert.equal(nextDunningStep({ attempt: 1 }).delayDays, 3);
  assert.equal(nextDunningStep({ attempt: 2 }).delayDays, 7);
  assert.equal(nextDunningStep({ attempt: 3 }).action, "SUSPEND_SUBSCRIPTION");
});
