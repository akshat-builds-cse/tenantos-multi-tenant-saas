export const PLAN_CATALOG = {
  free: {
    id: "free",
    slug: "free",
    name: "Starter Free",
    tagline: "For evaluation & single-team sandboxes",
    priceMonthly: 0,
    priceYearly: 0,
    maxUsers: 3,
    maxProjects: 5,
    includedApiCalls: 1000,
    overageRatePer1k: 0,
    stripePriceId: "price_free_local",
    isActive: true,
    features: [
      "Up to 3 team members",
      "Up to 5 active projects",
      "1,000 API calls / month",
      "Isolated tenant database"
    ]
  },
  pro: {
    id: "pro",
    slug: "pro",
    name: "Pro Growth",
    tagline: "For scaling B2B teams with automation & analytics",
    popular: true,
    priceMonthly: 29,
    priceYearly: 276,
    annualMonthlyUsd: 23,
    maxUsers: 25,
    maxProjects: 50,
    includedApiCalls: 50000,
    overageRatePer1k: 2,
    stripePriceId: process.env.STRIPE_PRICE_PRO || "price_pro_local",
    isActive: true,
    features: [
      "Up to 25 RBAC team members",
      "Up to 50 active projects",
      "50,000 API calls / month ($2 per 1k overage)",
      "Tenant API Keys + Audit Trail + CSV Export"
    ]
  },
  enterprise: {
    id: "enterprise",
    slug: "enterprise",
    name: "Enterprise Scale",
    tagline: "Dedicated throughput, SLA & custom compliance",
    priceMonthly: 99,
    priceYearly: 948,
    annualMonthlyUsd: 79,
    maxUsers: 500,
    maxProjects: 500,
    includedApiCalls: 500000,
    overageRatePer1k: 1,
    stripePriceId: process.env.STRIPE_PRICE_ENTERPRISE || "price_ent_local",
    isActive: true,
    features: [
      "500+ RBAC members & 500 projects",
      "500,000 API calls / month ($1 per 1k overage)",
      "Custom burst rate-limit & SLA",
      "Full Security Audit & Webhook Logs"
    ]
  }
};

export function listActivePlans() {
  return Object.values(PLAN_CATALOG).filter((p) => p.isActive);
}

export function getPlanPrice(planId, billingCycle = "monthly") {
  const plan = PLAN_CATALOG[planId] || PLAN_CATALOG.free;
  const isAnnual = billingCycle === "annual";
  return {
    plan,
    billingCycle: isAnnual ? "annual" : "monthly",
    unitMonthlyUsd: isAnnual ? (plan.annualMonthlyUsd ?? Math.round(plan.priceYearly / 12)) : plan.priceMonthly,
    billedTotalUsd: isAnnual ? plan.priceYearly : plan.priceMonthly,
    savingsPercent: isAnnual && plan.priceMonthly > 0 ? 20 : 0
  };
}
