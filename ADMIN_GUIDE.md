# Administrator Guide

**Status:** target operational guide. Administrative application screens and production authentication are not implemented.

## 1. Roles

The PRD describes CONSULTANT and ADMIN roles. The architecture adds SERVICE_WORKER as a non-human service identity. Role assignment must be enforced by the server, not by a client-side selector.

## 2. Catalog administration

Before a product can be published:

- verify product identity, SKU and revision;
- attach approved variants, components, dimensions and materials;
- attach compatibility rules and confirm rule ownership;
- verify source evidence and product approval;
- mark demo data explicitly;
- record an audit event for every change.

Do not publish sample records as real manufacturer products.

## 3. Asset administration

For every asset:

- record source and rights evidence;
- assign product and variant references;
- specify units, coordinate system and dimensions;
- calculate and verify SHA-256;
- assign accuracy class;
- run file, geometry and material validation;
- obtain approval before making the asset selectable.

Never promote project-generated proxy geometry to manufacturer CAD status without authoritative evidence.

## 4. Rules administration

Rules must be versioned, deterministic and testable. Changes require:

- documented rationale;
- named owner;
- test cases for positive and negative outcomes;
- review and approval;
- audit record;
- rollback or superseding version plan.

## 5. Integrations and environment configuration

- Configure providers through server-side adapters.
- Use the canonical environment registry.
- Keep Sandbox and Production secrets separate.
- Never paste credentials into HTML, source control or chat-visible configuration.
- Validate provider permissions and data-processing terms before activation.

## 6. Render and QA operations

- Monitor queue state, retries and worker health.
- Preserve immutable scene and asset references.
- Investigate failed geometry / dimension checks before retrying.
- REVIEW requires a human reviewer.
- Only authorized users may approve release artifacts.

## 7. Backup, recovery and incident handling

Provider-specific runbooks will be added after infrastructure is provisioned. Any incident involving exposed secrets, customer data or unapproved product assets must be recorded and escalated to the designated owner.

## 8. Environment administration

Use `ENVIRONMENT_REGISTRY.md` as the canonical variable and scope reference. Create/update sensitive values only in Vercel project Environment Variables. `DATABASE_URL` must be branch-specific; `APP_ENV` must be `sandbox` for Preview/Development and `production` for Production. Runtime credentials are branch-specific least-privilege roles; owner credentials are reserved for migrations. After any change, inspect target scopes, redeploy the affected environment and verify the current database/role without logging the connection string.

## 9. Database migration administration

Migrations are versioned under `database/migrations/`. Apply each migration to Sandbox first using the `hushoffice_owner` role, execute its verification scenarios, then apply the same SQL to Production. Apply the corresponding environment grant file after schema creation. Record the migration version and repository blob fingerprint in `schema_migrations`. Never use the application runtime role for DDL. Keep default privileges revoked; later migrations must explicitly grant required table permissions. Before release, confirm schema parity with Neon branch comparison.

## 10. Identity and tenant invitation administration

The production staff login boundary is provider-agnostic OIDC. Configure issuer, client ID, client secret, redirect URI and scopes only in Vercel sensitive/plain environment variables according to ENVIRONMENT_REGISTRY.md. Do not use the prototype role picker as authentication. Tenant invitations require an active tenant administrator/platform administrator membership; invitation token hashes are stored, not raw tokens. Revoke sessions by setting revoked_at; never delete audit history to hide an access event. Live OIDC configuration is intentionally pending provider tenant details.

## 11. Runtime operations

The web application runs from apps/web on Node 22.x in Vercel FRA1. Check /api/health for liveness and /api/health/ready for read-only database readiness. The readiness endpoint confirms the runtime role matches APP_ENV and PostgreSQL major 18; it does not validate customer data or tenant authorization. OIDC is disabled until provider variables and the secure session callback are implemented. Never expose DATABASE_URL to client code or use Production credentials locally.
