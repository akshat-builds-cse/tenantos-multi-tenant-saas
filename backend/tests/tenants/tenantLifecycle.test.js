import test from "node:test";
import assert from "node:assert/strict";
import { getTenantProfile, updateTenantStatus, updateTenantBranding, buildTenantExport } from "../../src/modules/tenants/tenantLifecycle.js";

test("updates tenant status, branding, custom domain, and exports JSON snapshot", () => {
  const base = getTenantProfile("beta");
  assert.equal(base.status, "active");

  const suspended = updateTenantStatus("beta", "suspended", "Unpaid invoice");
  assert.equal(suspended.status, "suspended");

  const branded = updateTenantBranding("beta", { customDomain: "app.beta.io", branding: { primaryColor: "#06b6d4" } });
  assert.equal(branded.customDomain, "app.beta.io");
  assert.equal(branded.branding.primaryColor, "#06b6d4");

  const exp = buildTenantExport("beta", { projectsCount: 3 });
  assert.equal(exp.format, "tenantos.export.v1");
  assert.equal(exp.projectsCount, 3);
  assert.equal(exp.tenant.status, "suspended");
});
