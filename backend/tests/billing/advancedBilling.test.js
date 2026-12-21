import test from "node:test";
import assert from "node:assert/strict";
import { calculateProration, createRefundRecord, applyCreditBalance } from "../../src/modules/billing/advancedBilling.js";

test("calculates mid-cycle upgrade and downgrade proration accurately", () => {
  const up = calculateProration({ oldPrice: 30, newPrice: 90, totalDays: 30, daysUsed: 15 });
  assert.equal(up.daysRemaining, 15);
  assert.equal(up.unusedCredit, 15);
  assert.equal(up.newCharge, 45);
  assert.equal(up.amountDueNow, 30);

  const down = calculateProration({ oldPrice: 90, newPrice: 30, totalDays: 30, daysUsed: 15 });
  assert.equal(down.amountDueNow, 0);
  assert.equal(down.creditAddedToWallet, 30);
});

test("creates valid refund record and applies customer credit balance", () => {
  const ref = createRefundRecord({ invoiceId: "INV-104", amount: 29, reason: "Duplicate" });
  assert.equal(ref.status, "requested");
  assert.equal(ref.amount, 29);

  const wallet = applyCreditBalance({ invoiceAmount: 100, creditBalance: 35 });
  assert.equal(wallet.creditUsed, 35);
  assert.equal(wallet.payableAmount, 65);
  assert.equal(wallet.remainingCredit, 0);
});
