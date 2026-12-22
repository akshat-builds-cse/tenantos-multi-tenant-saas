# TenantOS — 5-Minute Live Demo & Viva Guide

## 1. Live Demo Flow
1. **Workspace Login (`/login`):** Select `Alpha Corp` and `Owner`, enter workspace.
2. **Projects + Kanban Drag & Drop:** Show KPI cards, click `+ Load Demo Data`, drag a card across `Planned -> In Progress -> Done`, and click any card to open the Detail Drawer.
3. **Multi-Tenant Isolation:** Switch topbar dropdown from `Alpha Corp` to `Beta Labs` — Beta has its own isolated MongoDB database and sees 0 Alpha projects.
4. **Usage & Metered Billing:** Open **Usage & Analytics** (show tracked `2xx` requests & CSV export) and **Billing & Invoices** (show Dual-Mode Stripe adapter, Printable Invoice, and **Webhook Simulator** blocking duplicate event IDs).
5. **Enterprise Security:** Open **API Keys** (generate SHA-256 hashed key), **Security Audit Log** (`X-Request-Id`), **Ctrl + K Command Palette**, and **API & Isolation Lab** (`3/3 PASS`).

## 2. Key Viva Questions & Answers
- **Q: How is tenant data isolated?**
  Each tenant resolves to a separate Mongoose DB connection (`req.tenantDb`) using model factories (`conn.models.Name || conn.model(...)`), preventing cross-tenant model or query leakage.
- **Q: How does usage billing avoid overcharging?**
  `trackUsage` hooks `res.on("finish")` after auth/RBAC checks and records only `2xx` responses. Background sync uses idempotency keys and webhook handling deduplicates via unique `stripeEventId` in `billing_events`.
- **Q: How did you handle Stripe being invite-only in India?**
  Built a Dual-Mode Stripe Adapter: local usage estimation + Mock Stripe SDK by default, auto-switching to live Stripe SDK if `STRIPE_SECRET_KEY` is provided in `.env`.
