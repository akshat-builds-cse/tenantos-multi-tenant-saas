# TenantOS - Member 4 Mid Review Viva Q&A

## 1. How is multi-tenant isolation implemented?
Each company workspace runs with tenant-scoped routing inside its own isolated MongoDB Atlas database (DB-per-tenant architecture). Cross-tenant access attempts are blocked and verified in the Live API & Isolation Lab.

## 2. How does the Billing & Payment engine work?
We use the Adapter Pattern for Stripe with Dual-Mode support:
- Default mode: Sandbox / MOCK (safe for demos; Stripe India is invite-only).
- Live mode: Automatically switches to Live Stripe when STRIPE_SECRET_KEY is set.
- Note: Razorpay SDK is not integrated yet; it can be plugged into the same adapter interface as future scope.

## 3. What real backend logic is persisted in MongoDB Atlas vs demo data?
- Real persistent: Projects CRUD, immutable security audit logs, 18% GST calculation (CGST 9% + SGST 9% / IGST), proration and wallet credit math, promo coupons, dunning retries (Day 1 -> Day 3 -> Day 7 -> Pause), RBAC 403 guards, quota 402 guards, idempotency keys, and HMAC-SHA256 webhook verification.
- Preview / Sandbox: Stripe runs in MOCK mode by default, and analytics chart widgets explicitly display Demo Charts / Demo Data badges.

## 4. How do you prevent duplicate payments and unauthorized access?
- Idempotency keys prevent double charges on repeated checkout clicks or network retries.
- HMAC-SHA256 signatures authenticate /api/billing/webhook events.
- RBAC guards enforce Owner, Admin, Member, and Viewer permissions (HTTP 403 on unauthorized deletes/writes).
- Plan quota middleware blocks over-limit requests with HTTP 402.

## 5. Where is the project deployed?
- Frontend: Vercel (main branch) - https://tenantos-multi-tenant-saas.vercel.app
- Backend & Swagger Docs: Render (akshat branch) - https://tenantos-multi-tenant-saas.onrender.com/api/docs-ui
- Mid Review Demo Post: https://lnkd.in/p/g3uk4az8
