## Summary
- Describe what changed and which TenantOS module (Auth, Tenant Resolver, Projects, Usage, Billing, UI) is affected.

## Multi-Tenant & Security Checklist
- [ ] All DB queries use tenant-scoped connection (`req.tenantDb`) and model factories (`conn.models.X || conn.model(...)`).
- [ ] RBAC permission middleware (`requirePermission`) is applied on every protected route.
- [ ] No secrets, `.env`, or `node_modules` committed.
- [ ] Response format matches `{ success, data, message }` / `{ success: false, error: { code, message } }`.

## Verification
- [ ] `cd backend && npm test` passes
- [ ] `cd frontend && npm run build` passes
