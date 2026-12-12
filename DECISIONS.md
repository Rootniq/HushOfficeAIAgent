# Architecture Decision Records

This file records decisions and their status. Proposed items are not approvals.

## HO-ADR-001: Product independence

- **Status:** Approved by project owner.
- **Decision:** HushOffice AI Visual Studio is independent from Nexora and YourSauna.
- **Consequences:** No runtime dependency, shared database or repository copy. Reuse is limited to reviewed patterns unless separately approved.

## HO-ADR-002: Two product experiences

- **Status:** Proposed baseline derived from supplied materials.
- **Decision:** Keep Sales & Product Studio and Enterprise 3D Copilot as separate experiences over governed shared domain services.
- **Consequences:** Shared product / asset / session contracts are possible; UI flows and module boundaries remain distinct.

## HO-ADR-003: AI does not own product truth

- **Status:** Proposed baseline aligned with PRD.
- **Decision:** AI extracts intent and structured requirements. Catalog and deterministic RulesEngine own product matching and compatibility.
- **Consequences:** Model output must be schema-validated and cannot write approved product data or bypass handoff rules.

## HO-ADR-004: Protect deterministic product geometry

- **Status:** Proposed baseline derived from brief and HO-P0 audit.
- **Decision:** Engineering Mode uses approved geometry and materials. Creative Mode may generate environment and composition but must protect the product region.
- **Consequences:** Exact geometry claims require authoritative asset evidence and QA.

## HO-ADR-005: Separate high-quality rendering

- **Status:** Proposed baseline.
- **Decision:** Use a separate rendering worker for long-running, high-resolution rendering; Vercel is for web and lightweight API only.
- **Consequences:** Queue, worker, artifact storage and retry behavior require dedicated design.

## HO-ADR-006: PostgreSQL and Neon governance

- **Status:** Approved direction under HO-GOV-001; infrastructure not provisioned.
- **Decision:** Use one controlled Neon project with logically isolated Sandbox and Production branches / credentials.
- **Consequences:** No existing Nexora or YourSauna database may be reused. Exact branch and migration design belongs to HO-DB-01.

## HO-ADR-007: Standalone HTML Preview

- **Status:** Approved governance requirement.
- **Decision:** Every chapter affecting UI, workflow or documentation includes a self-contained HTML preview.
- **Consequences:** Preview must work without the application runtime and must not imply production functionality.

## HO-ADR-008: AI provider and hosting alternatives

- **Status:** Open.
- **Decision:** No final provider decision is made for AI, speech, object storage or rendering worker hosting.
- **Consequences:** Provider adapters and environment registry must remain provider-neutral until approved.

## ADR-HO-ARCH-01-R1-01: Hushfree M first reference product

Status: Accepted for architecture baseline. Use Hushfree M as first reference product while keeping domain extensible. Current product options require a dated manufacturer matrix before implementation.

## ADR-HO-ARCH-01-R1-02: pCon integration boundary

Status: Accepted. Treat pCon.box as manual import/export reference only. No API, automation right or integration credential is verified. Revisit after written confirmation from pCon/product owner.

## ADR-HO-ARCH-01-R1-03: AI design proposal boundary

Status: Accepted. AI returns structured candidate operations only. Protected geometry, catalogue and compatibility are enforced by deterministic server services.

## ADR-HO-ARCH-01-R1-04: asset rights and accuracy gates

Status: Accepted. Rights evidence and accuracy class are mandatory. Unknown rights or unverified geometry block manufacturer-accurate publication.

## ADR-HO-ENV-01-01: One Neon project with environment branches

Status: Accepted. One dedicated Neon project hosts `production` and `sandbox` branches in EU Central. Branches provide environment isolation while sharing the governed project and migration model. No application data is copied into Sandbox because Production is empty at bootstrap.

## ADR-HO-ENV-01-02: Separate branch-specific runtime roles

Status: Accepted. `hushoffice_prod_app` and `hushoffice_sandbox_app` are distinct least-privilege read/write roles. `hushoffice_owner` is not used by application runtime.

## ADR-HO-ENV-01-03: Canonical Vercel variable scopes

Status: Accepted. Same variable names across environments, distinct values and target scopes. `DATABASE_URL` is sensitive; `APP_ENV` is plain. No secret values are stored in Git.

## ADR-HO-ENV-01-04: Vercel Hobby deployment limitation

Status: Accepted with constraint. Deployment policy controls require Pro. Automatic Git deployments remain active; main merges may create a Production deployment of the static preview. The app runtime remains unimplemented and no Production application release is implied.

## ADR-HO-DB-01-01: Initial domain persistence model

Status: Accepted. The initial schema stores product catalogue, assets/provenance, customer sessions, requirements, leads, configurations, proposals, render jobs, QA, approvals, integrations and audit events in PostgreSQL. JSONB is reserved for variable payloads and versioned structures; identity, relationships, statuses and searchable dimensions remain relational.

## ADR-HO-DB-01-02: Tenant isolation

Status: Accepted. Tenant-owned rows use `tenant_id`, FORCE RLS and transaction-local `app.tenant_id`; user self-scope uses `app.user_id`. Composite foreign keys prevent a row from referencing another tenant's parent record. The API must authenticate and verify membership before setting context.

## ADR-HO-DB-01-03: Runtime privilege separation

Status: Accepted. Catalog data is read-only to runtime roles; operational tenant tables are read/write; audit is append-only; migration history and integration/environment configuration are admin-only. Default grants are revoked for future tables and sequences.

## ADR-HO-DB-01-04: Sandbox-first migration promotion

Status: Accepted. Apply and validate migrations in Sandbox before Production. Both branches currently hold identical schema version 0001 and identical seeded RBAC role definitions.

## ADR-HO-SEC-01-01: Provider-agnostic OIDC boundary

Status: Accepted for implementation. Staff identity uses OIDC Authorization Code + PKCE, with issuer/audience/signature/state/nonce validation. Microsoft Entra ID is a candidate based on the supplied brief's Microsoft 365 context, but no provider tenant or credentials are configured. The MVP's demo role selector remains demo-only.

## ADR-HO-SEC-01-02: Server-managed opaque sessions

Status: Accepted. Browser receives only a secure opaque __Host- cookie. Server persists a hash of the token in auth_sessions; raw session tokens and provider tokens are not stored in the browser's local storage or Git.

## ADR-HO-SEC-01-03: Tenant invitations require tenant admin role

Status: Accepted. Database RLS requires an active membership with tenant_admin or platform_admin role for invitation operations. API must repeat authorization checks and validate the target role.

## ADR-HO-BASE-01-01: Next.js web runtime

Status: Accepted. Use Next.js 16.4 App Router with React 19.3 and Node.js 22. The web runtime is under apps/web and deployed by the existing Vercel project in FRA1. The modular domain architecture and separate rendering worker remain unchanged.

## ADR-HO-BASE-01-02: Neon serverless HTTP driver for readiness

Status: Accepted. Use @neondatabase/serverless for server-side read-only readiness checks. The browser never receives the connection string. Transactional tenant operations require a separate trusted server transaction wrapper before implementation.

## ADR-HO-BASE-01-03: Fail-closed runtime state

Status: Accepted. Unknown APP_ENV, missing DATABASE_URL, mismatched runtime role, wrong PostgreSQL major or missing OIDC configuration never silently falls back to another environment or demo identity.
