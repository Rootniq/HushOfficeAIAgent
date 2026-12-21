# Database

## Current state

Dedicated Neon project: hushoffice-ai-visual-studio. Database: hushoffice. PostgreSQL 18. Two isolated branches exist.

| Environment | Branch | Tables | FORCE-RLS tables | Applied migrations |
|---|---|---:|---:|---|
| Sandbox | br-mute-wind-bhpolefe | 42 | 23 | 0001, 0002, 0003, 0004 |
| Production | br-raspy-meadow-bhvz2l40 | 38 | 20 | 0001, 0002 |

Migration 0003 is intentionally Sandbox-only. Production migration 0003 and OIDC login activation require separate release approval. Sandbox now contains one Hushfree M draft product, one pending source revision, three published dimensions, one draft source-baseline variant, ten internal component groups, eight material families, 35 unverified finish records, one REVIEW_REQUIRED compatibility policy and 11 quarantined/metadata-only asset intake records. No accessories have been invented. Production remains empty and unchanged.

## Migration files

- database/migrations/0001_initial_domain_schema.sql: initial domain model.
- database/migrations/0002_auth_sessions_invitations.sql: auth_sessions and tenant_invitations.
- database/migrations/0003_oidc_runtime_security_functions.sql: Sandbox-only auth_rate_limits table and restricted SECURITY DEFINER identity/session/rate-limit functions.
- database/grants/sandbox.sql and production.sql: branch-specific baseline grants.
- database/grants/sandbox-auth.sql and production-auth.sql: auth/invitation grants.
- database/seeds/0001_default_roles.sql: platform_admin, tenant_admin, consultant, sales_consultant, quality_reviewer, viewer.
- database/tests/schema-invariants.sql: read-only schema assertions.

Migration checksums recorded in schema_migrations:
- 0001_initial_domain_schema: 7acc187d1e54dfd08f150ee0738693546394650ae7ff60f2bb986cf966f1594e.
- 0002_auth_sessions_invitations: 197e52afd3de6f25a9eed464c2e3155460d40b9467af180bca71d39e43f8e118.
- Sandbox-only 0003_oidc_runtime_security_functions: eac0ceb5af35cc242299e9bbd935a050e74e087058a196f58c5e945fc0ebc471.
- HO-PROD-01 0004_catalogue_governance: 19ce244dcf24579e06e361ea17b67aae451c82539be7cac372d44b8154372153. GitHub Contents blob SHA verified against existing 0001/0002/0003 ledger entries.

## Actual domain tables

Identity and tenant: tenants, app_users, tenant_memberships, membership_roles, roles, auth_sessions, tenant_invitations. Sandbox additionally has auth_rate_limits.

Product catalogue: products, product_revisions, product_variants, product_components, product_dimensions, materials, finishes, accessories, compatibility_rules.

Assets: geometry_assets, asset_versions, asset_provenance, material_textures, scene_presets. Rights evidence is represented through asset_versions and asset_provenance fields; there is no separate asset_rights_evidence table in the current schema.

Customer and workflow: sessions, conversation_messages, requirements, consent_records, leads, consultant_notes.

Configuration and AI: configurations, component_placements, design_proposals.

Rendering and governance: render_jobs, render_artifacts, qa_reports, approval_events, integration_configs, environment_configs, audit_logs, schema_migrations.

## Tenant isolation

Tenant-owned tables use tenant_id and FORCE RLS. User self-scope uses current_app_user_id(). Tenant scope uses current_tenant_id(). Composite foreign keys prevent cross-tenant parent-child references. Invitation RLS requires an active tenant_admin or platform_admin membership. Auth sessions are self-scoped.

HO-SEC-02 implements the trusted transaction wrapper. It verifies the OIDC identity, active membership and role before setting transaction-local app.user_id and app.tenant_id. The authenticated tenant sessions endpoint is read-only. Customer CRUD and persistent kiosk workflows are not enabled.

## Runtime grants

- Product catalogue: SELECT only.
- Tenant operational tables: SELECT/INSERT/UPDATE/DELETE as scoped by RLS and API RBAC.
- Auth sessions and tenant invitations: SELECT/INSERT/UPDATE, no runtime DELETE.
- Audit logs: INSERT/SELECT only.
- schema_migrations, integration_configs and environment_configs: denied to runtime roles.
- Default privileges for future tables and sequences are revoked; every migration must explicitly grant required permissions.

## Migration operations

Apply schema changes to Sandbox first with hushoffice_owner, run database/tests/schema-invariants.sql and tenant isolation tests, compare schema, then apply the identical migration and grants to Production only after schema parity, UAT and explicit release approval. Record version and repository blob fingerprint in schema_migrations. Never run DDL as runtime role.

Current parity exception: Sandbox is one migration ahead of Production by design (0003). Do not treat this as accidental drift or copy it to Production without approval.

## Runtime connection

The Next.js readiness endpoint uses @neondatabase/serverless on the server for a read-only role/version check. Authenticated tenant APIs use the HO-SEC-02 transactional context wrapper; the tenant sessions proof endpoint is read-only. Product catalogue and customer write endpoints are not deployed.

## HO-SEC-02 migration 0003

Migration 0003 adds auth_rate_limits and restricted functions for identity resolution, session creation/rotation/context/touch/revocation and rate-limit consumption. The table is not directly accessible to runtime roles. Functions are SECURITY DEFINER, owned by hushoffice_owner, use a fixed search_path and have PUBLIC execution revoked; the branch-local runtime role receives explicit EXECUTE grants. The Sandbox schema has 39 tables while Production remains at 38. The 20 existing FORCE-RLS tables are unchanged.

### HO-SEC-02 application record

- Sandbox branch: br-mute-wind-bhpolefe.
- Migration: 0003_oidc_runtime_security_functions.
- Repository blob SHA-256: eac0ceb5af35cc242299e9bbd935a050e74e087058a196f58c5e945fc0ebc471.
- Result: 39 tables, 20 FORCE-RLS tables, migration history 0001/0002/0003, runtime role grants PASS.
- Synthetic identity/session/tenant isolation tests PASS; all temporary fixtures removed.
- Production branch remains unchanged at 38 tables and migrations 0001/0002.

## HO-PROD-01 migration 0004 (Sandbox only, schema and ledger reconciled)

Migration file: `database/migrations/0004_catalogue_governance.sql`.

Adds `catalogue_import_batches`, `catalogue_import_events` and `asset_intake_records`. All three tables have ENABLE RLS and FORCE RLS, no direct runtime table grants, and no broad write path. Sandbox application role receives EXECUTE only on `catalogue_create_import_batch`, `catalogue_review_import_batch`, `catalogue_list_import_batches`, `catalogue_list_asset_intake` and `catalogue_review_asset_intake`. Each function validates an active platform_admin membership. Production application role receives no access to the new tables or functions.

The Hushfree M baseline is a draft record, with revision state pending. Dimensions are source-backed and stored in millimetres. Materials/finishes remain unverified. The internal rule `OPTION_MATRIX_UNVERIFIED` returns review-required. Asset intake contains metadata only; storage_key remains NULL and rights_status remains unknown. The referenced DWG has no binary in the current attachment runtime.

Production remains at 38 tables and migrations 0001/0002. Do not apply migration 0004 to Production without separate release approval.


### HO-PROD-01 audit correction

The live Sandbox branch contains all three catalogue governance tables, five restricted catalogue functions, 42 public tables and 23 FORCE-RLS tables. The 0004 schema objects, seed records and migration-history row are now reconciled. The recorded checksum matches the GitHub Contents blob SHA and the established 0001/0002/0003 convention. Production remains at 38 tables and migrations 0001/0002.


## Environment-specific catalogue expectations (2026-12-13)

Sandbox is the only environment with the Hushfree M draft catalogue seed. Production intentionally has no product rows. A successful Production readiness check therefore does not imply a non-empty catalogue. The read API returns HTTP 200 with `products: []` when Production is connected and empty. The UI must present an explicit empty state and must not substitute sample product data.

HO-TEST-02 is application/test/documentation-only. No SQL migration or Production database write is included.


## HO-AI-01 persistence

No migration is added. Proposal persistence reuses existing `configurations`, `design_proposals` and `approval_events` tables. All writes and reads run through the existing tenant transaction context and RLS policies.

The raw user prompt is not stored. A SHA-256 prompt hash, provider/model metadata, structured proposal, validation status, rule versions, evidence and assumptions are stored. Approval decisions and reviewer reasons are appended to approval_events. The review queue reads the latest decision through a tenant-scoped lateral query.

Global material and finish rows are not sufficient proof of compatibility. A product-revision mapping or active versioned `option_allowed` rule is required before PASS. Accessories must be approved and scoped to the exact product revision. No Sandbox or Production data is seeded or modified by this code increment.

## HO-3D-01 data impact

No database migration or table change is included. Scene state, visual finish presets and viewport controls remain ephemeral client state. The Studio does not persist a configuration, upload asset bytes or write to catalogue, approval or audit tables. Sandbox simulation uses the existing read-only proposal simulation contract. Production database state remains unchanged.


## HO-ASSET-REGISTRY-02 data impact

No migration, table, function, grant or database seed is introduced. Existing catalogue and asset-intake structures remain unchanged. The S/M/L registry is a static non-sensitive metadata manifest at `apps/web/public/asset-registry-manifest.json`; source GLB/CAD bytes are not committed. The personal `/workspace` Kanban persists synthetic statuses and notes in browser localStorage only and does not write to Neon. Production and Sandbox data remain unchanged.
