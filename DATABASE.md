# Database

## Current state

Dedicated Neon project: hushoffice-ai-visual-studio. Database: hushoffice. PostgreSQL 18.7. Two branches: Production and Sandbox. Both branches have the same schema and migration history.

- Tables: 38.
- RLS enabled and FORCE RLS: 20 tables.
- Migrations applied: 0001_initial_domain_schema, 0002_auth_sessions_invitations.
- Baseline RBAC roles: 6.
- Tenant/customer/session/lead/product rows: none seeded.

## Migration files

- database/migrations/0001_initial_domain_schema.sql: initial domain model.
- database/migrations/0002_auth_sessions_invitations.sql: auth_sessions and tenant_invitations.
- database/grants/sandbox.sql and production.sql: branch-specific baseline grants.
- database/grants/sandbox-auth.sql and production-auth.sql: auth/invitation grants.
- database/seeds/0001_default_roles.sql: platform_admin, tenant_admin, consultant, sales_consultant, quality_reviewer, viewer.
- database/tests/schema-invariants.sql: read-only schema assertions.

## Domain groups

Identity and tenant: tenants, app_users, tenant_memberships, membership_roles, roles, auth_sessions, tenant_invitations.

Product catalogue: products, product_revisions, product_variants, product_components, product_dimensions, materials, finishes, accessories, compatibility_rules.

Assets: geometry_assets, asset_versions, asset_provenance, material_textures, scene_presets, asset_rights_evidence.

Customer and workflow: sessions, conversation_messages, requirements, consent_records, leads, consultant_notes.

Configuration and AI: configuration_sessions, configuration_options, component_placements, design_proposals, protected_zones.

Rendering and governance: render_jobs, render_artifacts, qa_reports, approval_events, integration_configs, environment_configs, audit_logs, schema_migrations.

## Tenant isolation

Tenant-owned tables use tenant_id and FORCE RLS. User self-scope uses current_app_user_id(). Tenant scope uses current_tenant_id(). Composite foreign keys prevent cross-tenant parent-child references. Invitation RLS requires an active tenant_admin or platform_admin membership. Auth sessions are self-scoped.

RLS context uses transaction-local app.user_id and app.tenant_id. The merged HO-SEC-02 runtime verifies OIDC identity and active membership before setting either value. The authenticated tenant sessions endpoint is read-only; customer CRUD and write workflows are not enabled.

## Runtime grants

- Product catalogue: SELECT only.
- Tenant operational tables: SELECT/INSERT/UPDATE/DELETE as scoped by RLS and API RBAC.
- Auth sessions and tenant invitations: SELECT/INSERT/UPDATE, no runtime DELETE.
- Audit logs: INSERT/SELECT only.
- schema_migrations, integration_configs and environment_configs: denied to runtime roles.
- Default privileges for future tables and sequences are revoked; every migration must explicitly grant required permissions.

## Migration operations

Apply to Sandbox first with hushoffice_owner, run database/tests/schema-invariants.sql and tenant isolation tests, compare schema, then apply identical migration/grants to Production. Record version and repository blob fingerprint in schema_migrations. Never run DDL as runtime role.

## Runtime connection

The Next.js readiness endpoint uses @neondatabase/serverless on the server for a read-only role/version check. It does not access tenant rows. Future tenant APIs must use a transactional driver/context wrapper rather than this simple readiness client.


## HO-SEC-02 migration 0003

Migration `0003_oidc_runtime_security_functions.sql` adds the internal `auth_rate_limits` table and narrowly scoped functions for identity resolution, session creation/rotation/context/touch/revocation and rate-limit consumption. The table is not directly accessible to runtime roles. Functions are SECURITY DEFINER, owned by `hushoffice_owner`, use a fixed `search_path` and have PUBLIC execution revoked; the branch-local runtime role present in the current Neon branch receives explicit EXECUTE grants. The schema becomes 39 tables while the 20 existing FORCE-RLS tables remain unchanged. Migration 0003 was applied to Sandbox on 2026-12-13 with repository blob SHA-256 `eac0ceb5af35cc242299e9bbd935a050e74e087058a196f58c5e945fc0ebc471`. Production remains at 38 tables and migration 0003 has not been applied there. Apply to Production only after a separately approved release.


### HO-SEC-02 Sandbox application record

- Branch: `br-mute-wind-bhpolefe` (Sandbox).
- Migration: `0003_oidc_runtime_security_functions`.
- Repository blob SHA-256: `eac0ceb5af35cc242299e9bbd935a050e74e087058a196f58c5e945fc0ebc471`.
- Result: 39 tables, 20 FORCE-RLS tables, migration history 0001/0002/0003, runtime role grants PASS.
- Synthetic identity/session/tenant isolation tests PASS; all temporary tenant, user, session and rate-limit fixtures removed.
- Production branch remains unchanged at 38 tables and migrations 0001/0002.
