# Stripe Dual-Mode Billing Setup Guide

TenantOS uses a **Dual-Mode Stripe Adapter** so the exact same billing flow works in both Sandbox/Mock mode and live Stripe mode with **zero code changes**.

## Mode 1: Mock / Sandbox (Default)
- Active automatically whenever `STRIPE_SECRET_KEY` is unset or empty.
- Supports full UI & API walkthroughs: plan upgrades, 18% GST invoices (CGST/SGST & IGST), proration, coupons, dunning retries (`D1 -> D3 -> D7 -> Pause`), and webhook testing without charging real cards.

## Mode 2: Real Stripe (Test or Live)
1. **API Key:** In Stripe Dashboard -> *Developers -> API keys*, copy `sk_test_...` (or `sk_live_...`).
2. **Webhook Endpoint:** In *Developers -> Webhooks -> Add endpoint*, register:
   `https://tenantos-multi-tenant-saas.onrender.com/api/billing/webhook`
   and copy the signing secret (`whsec_...`).
3. **Environment Variables** (set in Render Dashboard or local `backend/.env` — never commit):
   - `STRIPE_SECRET_KEY=sk_test_...`
   - `STRIPE_WEBHOOK_SECRET=whsec_...`
4. **Restart / Redeploy:** Backend automatically switches from `MOCK` to `STRIPE` mode.

## Security & Idempotency
- Every setup call supports an idempotency key to prevent duplicate charges.
- Incoming webhooks are verified via **HMAC-SHA256** against the raw request body and deduplicated using unique `stripeEventId` records in `billing_events`.
