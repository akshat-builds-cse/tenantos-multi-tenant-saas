# TenantOS - Month 1 Mid Review Demo Checklist (Member 4)

## Module Scope
Member 4: Projects, Metered Billing, GST, Audit Trail & Integration

## Live Production URLs
- Frontend (Vercel): https://tenantos-multi-tenant-saas.vercel.app
- Backend Health (Render): https://tenantos-multi-tenant-saas.onrender.com/api/health
- Swagger API Docs (Render): https://tenantos-multi-tenant-saas.onrender.com/api/docs-ui

## 2-3 Minute Live Demo Flow
1. Landing Page (/): Multi-tenant SaaS architecture and value proposition.
2. Public Pricing (/subscription): USD/INR plan switcher and Adapter: MOCK status.
3. Projects Workspace (/projects): Live Atlas DB sync, KPI cards, and MRR forecast.
4. Usage & Analytics: Live quota counter (58/1000) vs Demo Charts badge.
5. Metered Billing & GST: MRR overview, 18% GST split (CGST 9% + SGST 9%), and dunning retry.
6. Security Audit Trail: Live tenant-scoped CREATED/DELETED events and CSV export.
7. API & Isolation Lab: /api/health probe, cross-tenant blocking, and RBAC 403 guards.
8. Swagger Docs (/api/docs-ui): Live interactive endpoint documentation on Render.

## Viva: Real Persistence vs Sandbox/Demo
- Real (MongoDB Atlas): Projects CRUD, audit logs, billing/GST math, RBAC 403, quota 402, idempotency, HMAC-SHA256 webhooks.
- Sandbox/Preview: Stripe runs in Mock/Sandbox mode by default (switches live via STRIPE_SECRET_KEY); chart widgets marked Demo Data.

## Mid Review Readiness (27-28 Dec 2026)
- [x] Personal repo synced (akshat and main)
- [x] Live Vercel & Render deployments verified
- [x] Handover PDF pushed to team repo docs/
- [x] Mid Review LinkedIn demo video finalized
- [ ] LinkedIn video uploaded & link submitted on portal
- [ ] Team Work Distribution Doc confirmed
