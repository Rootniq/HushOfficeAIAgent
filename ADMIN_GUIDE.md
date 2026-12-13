# Administrator Guide

## Current operations

- Repository: Rootniq/HushOfficeAIAgent, default branch main.
- Web runtime: apps/web, Next.js 16.4, Node 22.x.
- Vercel project: hushoffice-ai-visual-studio, functions FRA1.
- Neon project: dedicated HushOffice project with Sandbox and Production branches.
- Database migrations: apply Sandbox first, validate, compare schema, then Production.
- Runtime endpoints: /api/health and /api/health/ready.

## Database administration

Use hushoffice_owner only for migrations and controlled administrative operations. Runtime roles are branch-specific and least-privilege. Never use Production credentials in local development. Run database/tests/schema-invariants.sql against both branches. Keep default privileges revoked and explicitly grant each new table/sequence in the relevant migration.

## Deployment administration

Vercel root directory is apps/web. Preview uses Sandbox APP_ENV and DATABASE_URL. Production uses Production APP_ENV and DATABASE_URL. Verify the final Preview, CI status and Sandbox UAT before merge. Main merge triggers Production deployment.

## Identity administration

OIDC provider is not configured. Do not enable staff login or use the prototype role picker for access control. After provider registration, set OIDC values only in Vercel environment variables. Tenant invitations require active tenant_admin/platform_admin membership. Revoke sessions by setting revoked_at; preserve audit records.

## Recovery

Retain previous READY deployments for rollback. For database changes, prefer additive migrations and tested forward-fix/restore plans. Do not drop or rewrite production data as part of routine rollback.

## HO-BASE-02 routes

- `/kiosk` and `/workspace` are public demo surfaces using synthetic fixtures only.
- `/ho-base-02-preview.html` is a standalone UI review artifact.
- Do not use these routes for real customer sessions or consultant operations.
- Do not remove the demo warning or connect local form state to a database until provider configuration, Sandbox UAT, operational security review and a separate approved persistence increment are complete.


## HO-SEC-02 identity operations

- Configure OIDC values only in Vercel sensitive environment variables. Callback URI must exactly match `OIDC_REDIRECT_URI`.
- `AUTH_SESSION_SECRET` must be a cryptographically random value of at least 32 bytes and must differ between Preview and Production.
- Choose `OIDC_CLIENT_AUTH_METHOD` according to provider support: `client_secret_basic` or `client_secret_post`.
- Pre-provision `app_users` with `auth_provider = 'oidc:' + normalized issuer` and exact provider `sub`; create active tenant membership and role assignment. Do not auto-provision from unverified email.
- Keep `hushoffice_owner` for migrations and controlled identity provisioning. The branch-local runtime role receives EXECUTE on the narrow auth functions and cannot read the rate-limit table.
- Migration 0003 is applied to Sandbox. Schema invariants, synthetic identity/session tests and tenant-isolation tests passed; temporary fixtures were removed. PR #9 is merged, run #51 passed post-merge Production smoke tests, and the matching Vercel Production deployment is READY. Complete Sandbox UAT with a provisioned provider and operational security review before login activation. Production migration 0003 and provider activation require separate release approval.
- Login returns 503 while OIDC configuration is incomplete. This is expected fail-closed behavior.
