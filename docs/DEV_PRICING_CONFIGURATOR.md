# Developer Plan & Pricing Configurator (`/dev/pricing`)

Restricted internal pricing console built for **TenantOS Member 4 (Projects, Billing & Integration)** so SaaS pricing plans, quotas, and features can be updated live without redeploying the frontend.

## Architecture & Security
- **Frontend Route:** `/dev/pricing` (`DevPricingConfigurator.jsx`)
- **API Helper:** `frontend/src/api/devPlans.js`
- **Backend Store & Routes:** `backend/src/modules/billing/planConfigStore.js` & `planConfigRoutes.js`
- **Access Control:** Protected by timing-safe `x-dev-key` header comparison against `DEV_ADMIN_KEY` env var (`sessionStorage` auto-lock enabled).
- **Audit Logging:** Every plan create, update, delete, or reset records the developer name and timestamp.

## Endpoints
- `GET /api/public/plans` — Live active plans consumed by `SubscriptionSection.jsx`
- `GET /api/dev/plans` — Full plan configuration & audit history (requires `x-dev-key`)
- `POST /api/dev/plans` — Create a new pricing tier (requires `x-dev-key`)
- `PATCH /api/dev/plans/:id` — Update price, quotas, features, or popular badge (requires `x-dev-key`)
- `DELETE /api/dev/plans/:id` — Remove a custom plan (requires `x-dev-key`)
- `POST /api/dev/plans/reset` — Restore default tiers (requires `x-dev-key`)

## Production Note
Render free tier uses an ephemeral disk, so `plans.config.json` resets to defaults on server restart or redeploy. Persisting plan configuration directly in MongoDB Atlas is scheduled as the next hardening upgrade.
