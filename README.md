# TenantOS — Multi-Tenant B2B SaaS Architecture

Enterprise multi-tenant B2B SaaS platform built with Node.js, Express, MongoDB Atlas (Database-per-Tenant isolation), and React (Vite).

## Core Architecture (Member 4 — Projects, Usage, Billing & Integration)
- **Database-per-Tenant Isolation:** Every workspace resolves to its own isolated Mongoose connection (`req.tenantDb`) using model factories (`conn.models.Name || conn.model(...)`).
- **Projects Workspace:** Full CRUD (`/api/projects`) with strict Zod validation, same-tenant `assignedTo` verification, Priority, Due Dates, Tags, Kanban Board, and Slide-over Detail Drawer.
- **2xx Usage Metering:** Event-driven `trackUsage` middleware (`res.on("finish")`) records authenticated `2xx` project API responses into `usage_events` and exposes `/api/usage?month=YYYY-MM`.
- **Dual-Mode Metered Billing:** `/api/billing` & `/api/billing/setup` run in **Local/Mock Stripe Mode** by default (zero-blocker fallback when Stripe is invite-only) and auto-switch to **Live Stripe SDK** when `STRIPE_SECRET_KEY` is configured in `.env`. Webhooks verify raw signatures and deduplicate via `billing_events`.
- **Enterprise Security:** Immutable `audit_logs` (`/api/audit`), SHA-256 hashed tenant API keys (`/api/keys`), per-tenant rate limiter (`429 RATE_LIMITED`), `X-Request-Id` tracing, and `Ctrl + K` Command Palette.

## Running Locally
1. Run backend tests (4 suites):
    cd backend && npm test
2. Start Backend (port 5000):
    cd backend && npm start
3. Start Frontend (port 5173):
    cd frontend && npm run dev
