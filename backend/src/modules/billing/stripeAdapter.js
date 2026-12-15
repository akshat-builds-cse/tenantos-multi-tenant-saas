import crypto from "node:crypto";

export function createMockStripeAdapter() {
  return {
    mode: "mock",

    async createCustomer({ tenantId, email, name }) {
      const suffix = crypto.randomBytes(4).toString("hex");
      return {
        id: `cus_mock_${tenantId || "tenant"}_${suffix}`,
        email: email || null,
        name: name || "TenantOS Workspace",
      };
    },

    async createMeteredSubscription({ customerId }) {
      const suffix = crypto.randomBytes(4).toString("hex");
      return {
        id: `sub_mock_${suffix}`,
        customerId,
        subscriptionItemId: `si_mock_${suffix}`,
        status: "active",
      };
    },

    async reportUsage({ subscriptionItemId, quantity, idempotencyKey }) {
      return {
        id: `mbur_mock_${crypto.randomBytes(4).toString("hex")}`,
        subscriptionItemId,
        quantity,
        idempotencyKey,
        recordedAt: new Date().toISOString(),
      };
    },

    verifyWebhookSignature(rawBody, signatureHeader, secret) {
      if (!signatureHeader) {
        const err = new Error("Missing stripe-signature header");
        err.status = 400;
        err.code = "VALIDATION_ERROR";
        throw err;
      }

      const payloadString = Buffer.isBuffer(rawBody)
        ? rawBody.toString("utf8")
        : typeof rawBody === "string"
        ? rawBody
        : JSON.stringify(rawBody || {});

      if (secret) {
        const expected = crypto
          .createHmac("sha256", secret)
          .update(payloadString)
          .digest("hex");
        const provided = String(signatureHeader).replace(/^v1=/, "");
        if (provided !== expected) {
          const err = new Error("Invalid webhook signature");
          err.status = 400;
          err.code = "VALIDATION_ERROR";
          throw err;
        }
      }

      return JSON.parse(payloadString);
    },
  };
}

export async function getStripeAdapter() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey || !secretKey.startsWith("sk_")) {
    return createMockStripeAdapter();
  }

  try {
    const { default: Stripe } = await import("stripe");
    const stripe = new Stripe(secretKey);

    return {
      mode: "stripe",

      async createCustomer({ email, name, tenantId }) {
        return stripe.customers.create({
          email,
          name,
          metadata: { tenantId: String(tenantId || "") },
        });
      },

      async createMeteredSubscription({ customerId, priceId }) {
        const sub = await stripe.subscriptions.create({
          customer: customerId,
          items: [{ price: priceId || process.env.STRIPE_METERED_PRICE_ID }],
        });
        return {
          id: sub.id,
          customerId,
          subscriptionItemId: sub.items?.data?.[0]?.id || null,
          status: sub.status === "active" ? "active" : "not_configured",
        };
      },

      async reportUsage({ subscriptionItemId, quantity, idempotencyKey }) {
        return stripe.subscriptionItems.createUsageRecord(
          subscriptionItemId,
          { quantity, timestamp: Math.floor(Date.now() / 1000), action: "increment" },
          { idempotencyKey }
        );
      },

      verifyWebhookSignature(rawBody, signatureHeader, secret) {
        return stripe.webhooks.constructEvent(rawBody, signatureHeader, secret);
      },
    };
  } catch {
    // Fallback safely to mock adapter if stripe SDK is not installed
    return createMockStripeAdapter();
  }
}
