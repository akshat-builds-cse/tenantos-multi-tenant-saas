# TenantOS — Release Notes (January 2027)

## Highlights
- **Dynamic `/dev/pricing` Persistence (`dfde652`):** Pricing catalog (`plan_configs`) and latest 25 audit trail entries (`plan_config_audit`) persist in MongoDB Atlas with auto-hydration on startup and local fallback.
- **Enterprise Billing & Metering:** Live 2xx request metering, printable invoice modal, mid-cycle proration, 18% GST split (CGST/SGST), dunning retry policy, and HMAC-verified webhook delivery logs.
- **Security & Isolation:** DB-per-tenant isolation routing, RBAC matrix (Owner/Admin/Member/Viewer), scoped tenant API keys with idempotency guards, and immutable per-tenant audit logs.

## Live Deployments
- **Frontend (Vercel):** https://tenantos-multi-tenant-saas.vercel.app
- **Backend Health (Render):** https://tenantos-multi-tenant-saas.onrender.com/api/health
- **API Docs (Swagger UI):** https://tenantos-multi-tenant-saas.onrender.com/api/docs-ui
