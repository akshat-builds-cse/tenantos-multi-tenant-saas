# TenantOS Member 4 — API Reference

All responses follow the standard envelope:
- Success: `{ "success": true, "data": <payload>, "message": "OK" }`
- Error: `{ "success": false, "error": { "code": "<CODE>", "message": "<reason>" } }`

| Method | Endpoint | Permission | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Health check, Atlas DB status & latency |
| GET | `/api/docs` | Public | OpenAPI 3.0 specification JSON |
| GET | `/api/projects` | `projects:read` | List tenant-scoped projects |
| POST | `/api/projects` | `projects:create` | Create project (validates same-tenant `assignedTo`) |
| PATCH | `/api/projects/:id` | `projects:update` | Update project fields |
| DELETE | `/api/projects/:id` | `projects:delete` | Delete project |
| GET | `/api/usage?month=YYYY-MM` | `billing:read` | Monthly & daily `2xx` API usage breakdown |
| GET | `/api/billing` | `billing:read` | Current monthly metered bill estimate |
| POST | `/api/billing/setup` | `billing:manage` | Activate Dual-Mode Stripe/Mock billing |
| POST | `/api/billing/webhook` | Stripe Signature | Idempotent webhook handler (`billing_events`) |
| GET | `/api/audit` | `audit:read` | Immutable tenant audit trail |
| GET | `/api/keys` | `apikeys:manage` | List masked tenant API keys |
| POST | `/api/keys` | `apikeys:manage` | Generate SHA-256 hashed `tos_live_` API key |
| DELETE | `/api/keys/:id` | `apikeys:manage` | Revoke tenant API key |
