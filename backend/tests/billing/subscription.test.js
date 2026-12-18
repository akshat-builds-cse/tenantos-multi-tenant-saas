import test from "node:test";
import assert from "node:assert/strict";
import {
  checkoutSubscription,
  cancelSubscription,
  getBillingSummary,
} from "../../src/modules/billing/service.js";
import { enforceSubscription } from "../../src/middleware/subscription.js";
import { evaluateTenantSubscriptionExpiry } from "../../src/jobs/subscriptionExpiry.js";

function createInMemoryBillingDb() {
  let accountDoc = null;
  const usageEvents = [];

  class BillingAccount {
    constructor(data = {}) {
      Object.assign(this, {
        plan: "free",
        billingCycle: "monthly",
        subscriptionStatus: "active",
        gracePeriodDays: 7,
        autoRenew: true,
        paymentMethodLast4: "4242",
        status: "not_configured",
        mode: "mock",
        currency: "usd",
        unitPriceMinor: 5,
        history: [],
        ...data,
      });
    }
    async save() {
      accountDoc = this;
      return this;
    }
    static async findOne() {
      if (!accountDoc) return null;
      return Object.assign(new BillingAccount(accountDoc), {
        lean: async () => ({ ...accountDoc }),
      });
    }
    static findOneAndUpdate(_q, update) {
      if (accountDoc && update?.$set) Object.assign(accountDoc, update.$set);
      return Promise.resolve(accountDoc);
    }
  }

  // Support BillingAccount.findOne({}).lean()
  BillingAccount.findOne = () => ({
    lean: async () => (accountDoc ? { ...accountDoc } : null),
    then: (resolve) => resolve(accountDoc),
  });

  const UsageEvent = {
    find: () => ({ lean: async () => usageEvents }),
    aggregate: async () => [{ total: usageEvents.length }],
  };

  return {
    models: { BillingAccount, UsageEvent },
    model: () => BillingAccount,
  };
}

test("Subscription checkout supports monthly/annual pricing, cancel, 402 guard, and expiry", async () => {
  const conn = createInMemoryBillingDb();

  const mockAdapter = {
    mode: "mock",
    async createCustomer({ tenantId }) {
      return { id: `cus_test_${tenantId}` };
    },
    async createMeteredSubscription({ customerId }) {
      return { id: `sub_test_${customerId}`, subscriptionItemId: `si_test_1` };
    },
  };

  const res = await checkoutSubscription({
    tenantDb: conn,
    tenantId: "alpha",
    email: "owner@alpha.io",
    name: "Alpha Corp",
    plan: "pro",
    billingCycle: "annual",
    paymentMethodLast4: "8819",
    adapterOverride: mockAdapter,
  });

  assert.equal(res.plan, "pro");
  assert.equal(res.billingCycle, "annual");
  assert.equal(res.billedTotalUsd, 276);
  assert.equal(res.paymentMethodLast4, "8819");

  const summary = await getBillingSummary({ tenantDb: conn });
  assert.equal(summary.plan, "pro");
  assert.equal(summary.history.length, 1);

  const canceled = await cancelSubscription({ tenantDb: conn });
  assert.equal(canceled.autoRenew, false);
  assert.equal(canceled.subscriptionStatus, "canceled");

  const futureDate = new Date(Date.now() + 400 * 24 * 60 * 60 * 1000);
  const expiry = await evaluateTenantSubscriptionExpiry(conn, futureDate);
  assert.equal(expiry.status, "suspended");

  let statusCode = 200;
  let body = null;
  await enforceSubscription(
    { tenantDb: conn, originalUrl: "/api/projects" },
    {
      status(code) {
        statusCode = code;
        return this;
      },
      json(payload) {
        body = payload;
        return this;
      },
      setHeader() {},
    },
    () => {}
  );
  assert.equal(statusCode, 402);
  assert.equal(body?.error?.code, "PAYMENT_REQUIRED");
});
