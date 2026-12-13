export const TENANT_FIXTURES = {
  alpha: { id: "660000000000000000000001", slug: "alpha", databaseName: "tenantos_alpha_test", companyName: "Alpha Corp" },
  beta: { id: "660000000000000000000002", slug: "beta", databaseName: "tenantos_beta_test", companyName: "Beta Labs" }
};

export const USER_FIXTURES = {
  alphaAdmin: {
    id: "661000000000000000000001",
    tenantId: TENANT_FIXTURES.alpha.id,
    roleId: "662000000000000000000001",
    permissions: ["projects:read", "projects:create", "projects:update", "projects:delete", "billing:read", "billing:manage"]
  },
  alphaViewer: {
    id: "661000000000000000000002",
    tenantId: TENANT_FIXTURES.alpha.id,
    roleId: "662000000000000000000002",
    permissions: ["projects:read"]
  },
  betaAdmin: {
    id: "661000000000000000000003",
    tenantId: TENANT_FIXTURES.beta.id,
    roleId: "662000000000000000000003",
    permissions: ["projects:read", "projects:create", "projects:update", "projects:delete"]
  }
};

export const PROJECT_FIXTURES = {
  validCreate: {
    name: "Zero-Trust API Gateway",
    description: "Tenant isolation & metered usage rollout",
    status: "in_progress",
    assignedTo: [USER_FIXTURES.alphaAdmin.id]
  },
  invalidCrossTenantAssign: {
    name: "Cross Tenant Leak Test",
    description: "Should fail because assigned user belongs to Beta",
    status: "planned",
    assignedTo: [USER_FIXTURES.betaAdmin.id]
  }
};

export const BILLING_FIXTURES = {
  sampleMonth: "2026-12",
  unitPriceMinor: 1,
  currency: "usd",
  meterEventName: "tenantos_api_request"
};
