# API Reference

## Runtime endpoints

| Method | Path | State | Purpose |
|---|---|---|---|
| GET | /api/health | Implemented | Liveness and safe environment/authentication state |
| GET | /api/health/ready | Implemented | Read-only Neon connection, expected runtime role and PostgreSQL major check |

Both endpoints are dynamic and return Cache-Control: no-store. They do not expose connection strings, database host/name, role name, passwords or raw SQL errors.

## Planned authentication endpoints

| Method | Path | State | Purpose |
|---|---|---|---|
| GET | /api/v1/auth/login | Proposed | Start OIDC Authorization Code + PKCE |
| GET | /api/v1/auth/callback | Proposed | Validate state, nonce, issuer, audience and signature |
| GET | /api/v1/auth/session | Proposed | Return safe current-user and tenant-membership projection |
| POST | /api/v1/auth/logout | Proposed | Revoke session and clear cookie |
| GET | /api/v1/tenants | Proposed | List active memberships for authenticated user |
| POST | /api/v1/tenants/{tenantId}/invitations | Proposed | Create invitation after tenant-admin authorization |
| POST | /api/v1/invitations/accept | Proposed | Accept one-time invitation after identity/email verification |

## Planned product endpoints

Product catalogue, configuration schema, design proposals, validation, scene creation, CAD import, render jobs, QA reports and approval events are described in ARCHITECTURE.md and DATABASE.md. They are contracts only; no customer-facing handlers are deployed.

## Security requirements

- Authenticate and authorize server-side.
- Apply CSRF and same-origin checks to cookie-authenticated state-changing requests.
- Verify tenant membership and role before setting transaction-local app.user_id and app.tenant_id.
- Use deterministic product rules after AI proposal generation.
- Never expose raw tokens, token hashes, provider credentials or DB connection details.

## HO-BASE-02 presentation routes

| Method | Path | State | Purpose |
|---|---|---|---|
| GET | /kiosk | Implemented, demo-only | Client-side requirements capture and local handoff preview |
| GET | /workspace | Implemented, demo-only | Consultant UI with synthetic sessions and ephemeral notes |
| GET | /ho-base-02-preview.html | Implemented | Standalone UI/UX preview |

These are page routes, not data APIs. They do not read or write Neon, accept customer records, authenticate staff or transmit form data. No new backend endpoint was introduced in HO-BASE-02.
