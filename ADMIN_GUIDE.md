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
- Do not remove the demo warning or connect the local form state to a database before HO-SEC-02 security review and a separate approved persistence increment.
