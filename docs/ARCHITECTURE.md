# TenantOS — System Architecture & Member 4 Specification

## 1. Multi-Tenant Isolation Model
- **Database-per-Tenant:** Each workspace resolves to an isolated Mongoose database connection (`req.tenantDb`).
- **Model Factory Pattern:** All Mongoose models (`Project`, `UsageEvent`, `BillingAccount`, `BillingEvent`, `AuditLog`, `ApiKey`) are registered per connection via `conn.models.Name || conn.model(...)` to prevent cross-tenant model leakage.

## 2. Request Lifecycle & Security Pipeline
1. **Request Tracing:** Every request receives a unique `X-Request-Id` header.
2. **Tenant Rate Limiter:** Enforces per-tenant sliding window quotas (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `429 RATE_LIMITED`).
3. **Tenant Resolution:** Resolves `req.tenantDb` via subdomain, `x-tenant-subdomain`, or dev tenant header.
4. **Authentication & RBAC:** Supports JWT/session middleware, `x-api-key` (`SHA-256` hashed tenant keys), and role-based permissions (`owner`, `admin`, `member`, `viewer`).
5. **Usage Metering (`res.on("finish")`):** Counts only authenticated `2xx` project API calls into `usage_events`.
6. **Audit Trail:** Records immutable `audit_logs` on project mutations, billing setup, and API key lifecycle events.

## 3. Dual-Mode Metered Billing & Webhook Idempotency
- **Mock / Local Mode (Default):** Calculates monthly estimates (`requestCount * unitPriceMinor`) directly from MongoDB `usage_events` without requiring live Stripe credentials.
- **Live Stripe Mode:** Automatically activates when `STRIPE_SECRET_KEY` is configured in `.env`.
- **Webhook Safety:** `/api/billing/webhook` parses raw JSON bodies before `express.json()`, validates `stripe-signature`, and deduplicates events via unique `stripeEventId` in `billing_events`.

## 4. Verification
Run all 5 automated test suites from `backend/`:
    npm test
