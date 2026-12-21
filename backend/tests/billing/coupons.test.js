import test from "node:test";
import assert from "node:assert/strict";
import { validateCoupon } from "../../src/modules/billing/coupons.js";

test("applies valid TENANT20 discount accurately", () => {
  const res = validateCoupon({ code: "tenant20", amount: 276 });
  assert.equal(res.valid, true);
  assert.equal(res.discount, 55.2);
  assert.equal(res.finalAmount, 220.8);
});

test("rejects unknown or expired coupons", () => {
  assert.equal(validateCoupon({ code: "FAKE99", amount: 100 }).reason, "INVALID_COUPON");
  assert.equal(validateCoupon({ code: "TENANT20", amount: 100, now: new Date("2030-01-01") }).reason, "COUPON_EXPIRED");
});
