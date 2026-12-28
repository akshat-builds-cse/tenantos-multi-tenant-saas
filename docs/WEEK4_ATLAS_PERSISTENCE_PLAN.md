# Week 4 Plan: MongoDB Atlas Persistence for Pricing Config

## Context
Currently, `/dev/pricing` writes plan edits to `backend/src/modules/billing/plans.config.json`. Because Render's free tier uses an ephemeral filesystem, custom pricing changes reset to defaults (`$0 / $29 / $99`) after a server restart or redeploy.

## Planned Migration (Week 4)
1. **Master Schema (`plan_configs`):** Store active plan definitions (`id`, `name`, `priceUsd`, `annualDiscountPct`, `limits`, `features`, `isPopular`, `active`, `updatedBy`, `updatedAt`) in the master MongoDB Atlas database.
2. **Audit Collection (`plan_config_audit`):** Persist every create, update, delete, and reset action immutably with developer name, previous snapshot, and timestamp.
3. **Zero-Downtime Fallback:** Update `planConfigStore.js` to read from Atlas first with automatic in-memory caching and fallback defaults if Atlas is temporarily unreachable.
4. **Verification Gate:** Edit a plan in `/dev/pricing`, restart the Render service, and confirm `/api/public/plans` and `SubscriptionSection.jsx` retain the updated price.
