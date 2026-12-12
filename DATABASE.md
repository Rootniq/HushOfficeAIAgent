# Database Model Baseline

**Status:** proposed logical schema. No HushOffice database has been provisioned and no migrations have been applied.

## 1. Design principles

- PostgreSQL is the proposed durable relational store under the accepted HO-GOV-001 Neon governance model.
- Sandbox and Production are logically isolated.
- Migrations are versioned and applied through a controlled workflow.
- Product, rule and asset revisions are immutable or explicitly versioned.
- Demo records are explicitly marked and cannot be confused with approved catalog records.
- Binary files are stored outside relational rows; the database stores metadata and object references.
- Personal data is minimized and retention is configurable.

## 2. Proposed entities

| Entity | Key fields | Purpose |
|---|---|---|
| Product | id, sku, name, status, source, revision | Product master |
| ProductVariant | id, product_id, code, name, approval_status | Color / finish / model variant |
| ProductComponent | id, product_id, component_code, required | Construction components |
| ProductDimension | id, product_id, dimension_code, value, unit, tolerance | Declared dimensions |
| Material | id, code, name, approval_status, properties | Approved material |
| Finish | id, material_id, code, name, color_reference | Finish and color |
| Accessory | id, code, name, status | Equipment catalog |
| CompatibilityRule | id, rule_code, version, severity, definition, active | Deterministic product rule |
| ProductRuleBinding | product_id, rule_id | Rule applicability |
| GeometryAsset | id, product_id, asset_type, accuracy_class, status | Model / geometry metadata |
| AssetVersion | id, asset_id, version, sha256, source_uri, rights_status | Immutable asset revision |
| AssetProvenance | id, asset_version_id, source, license, evidence_uri | Origin and rights evidence |
| ScenePreset | id, name, version, parameters | Camera / lighting / environment |
| Session | id, language, channel, status, started_at, ended_at | Visitor session |
| ConversationMessage | id, session_id, role, content, created_at | Conversation record subject to retention |
| Requirement | id, session_id, code, value, confidence, source | Normalized requirement |
| Lead | id, session_id, contact fields, consent_record_id | Optional contact record |
| ConsentRecord | id, session_id, purpose, granted, timestamp, policy_version | Consent evidence |
| ConsultantNote | id, session_id, author_id, body, created_at | Internal handoff note |
| RenderJob | id, session_id, scene_spec, status, idempotency_key | Render lifecycle |
| RenderArtifact | id, render_job_id, asset_uri, sha256, version | Output image / file |
| QAReport | id, render_job_id, status, checks, reviewer_id | QA evidence |
| ApprovalEvent | id, artifact_id, actor_id, decision, comment, timestamp | Human approval |
| AuditEvent | id, actor, action, resource, timestamp, correlation_id | Traceability |

## 3. Key relationships

- Product 1:N ProductVariant, ProductComponent, ProductDimension and GeometryAsset.
- ProductVariant N:1 Product.
- Material 1:N Finish.
- Product and CompatibilityRule have an N:M relationship through ProductRuleBinding.
- GeometryAsset 1:N AssetVersion.
- AssetVersion 1:N AssetProvenance.
- Session 1:N ConversationMessage and Requirement.
- Session 0:1 Lead, with ConsentRecord linked to the purpose and policy version.
- Session 1:N RenderJob.
- RenderJob 1:N RenderArtifact and 0:N QAReport.
- RenderArtifact 1:N ApprovalEvent.
- All administrative and release-critical changes emit AuditEvent.

## 4. Index and integrity recommendations

- Unique index on Product.sku and scoped product variant codes.
- Index foreign keys and common status / created_at filters.
- Unique index on AssetVersion(asset_id, version).
- Unique index on AssetVersion.sha256 where checksum is present.
- Unique index on RenderJob.idempotency_key.
- Foreign keys for all domain relations.
- Check constraints for positive dimensions and valid lifecycle status.
- Store timestamps in UTC.
- Use explicit units for all geometry dimensions.
- Do not use free-form JSON as the only representation of compatibility or product dimensions.

## 5. Data lifecycle and retention

Retention periods for transcripts, lead data, renders and audit events are open decisions requiring business, legal and security approval. Implement deletion / anonymization policies only after these periods are agreed.

## 6. Migration policy

- Migration files are immutable after being applied.
- Sandbox migration is validated before Production.
- Production schema changes require a backup / recovery plan and reviewed migration.
- Never point HushOffice migrations at a Nexora or YourSauna database.
- No database or connection string is created in HO-ARCH-01.

## 8. HO-ARCH-01-R1: configurator entities

Proposed entities, no migration created: ProductRevision (revision, source, approval); ConfigurationSchema (revision, version, constraints); ConfigurationOption (code, type, material/accessory, allowed values); ConfigurationSession (product revision, selections); DesignProposal (prompt, operations, assumptions, status, model metadata); ComponentPlacement (scene, component, transform, constraints); ProtectedZone (product revision, zone type, geometry reference, restriction); CompatibilityRule (ruleset, predicate, result, evidence, owner); CADImportJob (source asset, format, toolchain, validation); AssetRightsEvidence (owner, permitted uses, territory, expiry, evidence, status); ProductProject (owner, configuration and approval state).

Every configuration and scene retains immutable product revision, ruleset and asset-version references. Binary CAD, textures and renders belong in object storage; metadata, hashes and relationships belong in PostgreSQL.

## 9. HO-ENV-01: provisioned Neon infrastructure

- Project: `hushoffice-ai-platform`, ID `soft-wave-99374557`.
- Region: `aws-eu-central-1`; PostgreSQL 18.7.
- Database: `hushoffice`.
- Production branch: `br-raspy-meadow-bhvz2l40`, default branch.
- Sandbox branch: `br-mute-wind-bhpolefe`, cloned from the clean Production branch before migrations or application data.
- Migration/admin role: `hushoffice_owner` (not for application runtime).
- Runtime roles: `hushoffice_prod_app` on Production and `hushoffice_sandbox_app` on Sandbox, each read/write scoped to `hushoffice.public`.

Connectivity verification on each branch returned the expected database, distinct runtime role and PostgreSQL 18.7. No application tables or migrations exist yet. Vercel stores branch-specific connection strings as sensitive environment variables; never copy values into this file or source control. The application schema, RLS and tenant policies belong to HO-DB-01.

## 10. HO-DB-01: initial domain schema

Migration: `database/migrations/0001_initial_domain_schema.sql`. Environment-specific grants: `database/grants/sandbox.sql` and `database/grants/production.sql`. RBAC seed: `database/seeds/0001_default_roles.sql`.

The initial migration creates 36 tables spanning schema history; tenants, users, memberships and roles; products, revisions, variants, components, dimensions, materials, finishes, accessories and compatibility rules; geometry assets, versions, provenance, textures and scene presets; sessions, messages, requirements, consent, leads and consultant notes; configurations, placements and AI proposals; render jobs/artifacts, QA reports and approvals; integration/environment configuration and audit logs.

Migration version `0001_initial_domain_schema` is recorded on both branches. Its repository blob SHA-256 fingerprint is `7acc187d1e54dfd08f150ee0738693546394650ae7ff60f2bb986cf966f1594e`.

Both branches have 36 tables, 18 RLS-enabled and FORCE-RLS tables. The schema comparison is structurally identical; only branch-specific runtime-role ACL names differ. Catalog tables are read-only to runtime roles. Tenant operational tables are read/write. `schema_migrations`, `integration_configs` and `environment_configs` are inaccessible to runtime roles. Audit logs allow insert/select but not update/delete. Default privileges for future tables/sequences are revoked and must be explicitly granted by later migrations.

The Sandbox and Production branches each contain six baseline roles in the `roles` table. No tenant, customer, lead, session or product records were seeded.

RLS context uses transaction-local PostgreSQL settings `app.tenant_id` and `app.user_id`. The trusted application API must validate user membership before setting these values. RLS is defense-in-depth; direct client connections are not permitted. The server must set context inside each transaction and must never trust tenant IDs supplied by the browser without authorization.

## 11. HO-SEC-01: authentication persistence

Migration: database/migrations/0002_auth_sessions_invitations.sql. Runtime grants: database/grants/sandbox-auth.sql and database/grants/production-auth.sql.

Adds auth_sessions with provider/subject, token hash, expiry, revocation, last-seen and optional MFA timestamp. Raw session tokens are never stored. RLS self-scope is based on current_app_user_id(); the runtime role can SELECT/INSERT/UPDATE only its own session rows.

Adds tenant_invitations with normalized email, role, inviter membership, token hash, status and expiry. RLS requires an active membership with tenant_admin or platform_admin role in the current tenant for SELECT/INSERT/UPDATE. Composite FK ties the inviter membership to the same tenant. Partial unique index prevents multiple pending invitations for the same tenant/email.

Migration 0002_auth_sessions_invitations is applied to both branches and recorded with repository blob fingerprint 197e52afd3de6f25a9eed464c2e3155460d40b9467af180bca71d39e43f8e118. Both branches now contain 38 tables and 20 FORCE-RLS tables. Structural schema parity remains; only runtime role ACL names differ.

## 12. HO-BASE-01 database runtime access

The web runtime uses `@neondatabase/serverless` over the server-side HTTP driver. Only `/api/health/ready` currently performs a read-only query: current_user and PostgreSQL server_version_num. It verifies `hushoffice_sandbox_app` for Sandbox and `hushoffice_prod_app` for Production and requires PostgreSQL major 18. It returns no host, database name, role name, password or raw SQL error. No tenant context is set by this endpoint because it accesses no tenant-owned rows. All future tenant routes must use the HO-SEC-01 authenticated transaction wrapper before querying tenant data.
