# Testing Strategy and Evidence

## Automated runtime checks

- Node.js unit tests validate APP_ENV mapping, expected database role, missing DATABASE_URL and fail-closed OIDC state.
- Next.js production build runs in GitHub Actions.
- HO-TEST-01 adds Playwright Chromium E2E for liveness, readiness fail-closed behavior, dashboard rendering, security headers, robots noindex and mobile layout.
- Static preview/documentation validation checks standalone HTML pages and required project docs.

## Database invariants

database/tests/schema-invariants.sql is read-only. It asserts 38 tables, 20 FORCE-RLS tables, migration history 0001/0002, six baseline roles, empty customer-data tables and least-privilege runtime grants. It is executed against both branches.

## Manual database security evidence

- Tenant A sees only Tenant A session/user/tenant records.
- Cross-tenant session insert is rejected by RLS.
- Cross-tenant child/session relation is rejected by composite FK.
- Auth session is visible only to its owner.
- Tenant administrator can create tenant invitation.
- Consultant invitation creation is rejected by invitation RLS.
- Temporary fixtures are removed after tests.

## Release validation

One chapter = one branch, one PR, one final Vercel Preview and one validation cycle. Required evidence: GitHub Actions PASS, Vercel Preview READY, runtime health/readiness, database branch mapping, Sandbox UAT and documentation consistency. Production smoke test follows merge.

## Current limitations

OIDC callback, session lifecycle, tenant transaction wrapper, customer CRUD, kiosk, configurator, AI and rendering are not implemented. Their tests are not claimed as PASS.
