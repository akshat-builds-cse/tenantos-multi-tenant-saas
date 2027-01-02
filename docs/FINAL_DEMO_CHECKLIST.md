# TenantOS — Final Demo Verification Checklist

## Pre-Demo Live Checks
- [x] Frontend live on Vercel: https://tenantos-multi-tenant-saas.vercel.app
- [x] Backend health check returns `status: "ok"` and `dbStatus: "connected"`
- [x] Interactive OpenAPI 3.0 docs live at `/api/docs-ui`

## Core Flow Walkthrough
- [x] **Isolation Lab:** Verified 4 passing tenant checks and 2 blocked cross-tenant/RBAC requests
- [x] **RBAC Matrix:** Confirmed Owner, Admin, Member, and Viewer permissions enforcement
- [x] **Scoped API Keys:** Rate limits, masked secret copy, revoke, and idempotency guards verified
- [x] **Security Audit Log:** Per-tenant create/delete events logged with CSV export support
- [x] **Metered Billing & Invoices:** Live 2xx metering calculates usage estimates with printable PDF modal
- [x] **Enterprise Billing Ops:** Proration, 18% GST split (CGST/SGST), dunning retries, and HMAC webhook logs (`200 delivered`)
- [x] **Dynamic `/dev/pricing`:** Live updates persist in MongoDB Atlas (`plan_configs` & `plan_config_audit`) and sync immediately to tenant workspaces

## Security Hygiene
- [x] No `.env` files, credentials, or admin keys committed or exposed in public demos
