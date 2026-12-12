# Roadmap

**Current chapter:** HO-ARCH-01  
**Current status:** Architecture and repository baseline being documented.  
**Planning rule:** One chapter = one branch = one PR = one final Preview = one validation and Sandbox UAT.

## Delivery sequence

| Order | Chapter | Scope | Status / exit condition |
|---:|---|---|---|
| 0 | HO-P0 Discovery | Product discovery, prototype audit, feasibility, source asset intake requirements | Discovery report supplied. Manufacturer asset and IP evidence remain open. |
| 1 | HO-GOV-001 | Project governance, architecture and delivery standard | Accepted by project owner. |
| 2 | HO-ARCH-01 | Architecture baseline, domain contracts, data model, docs, repository foundation and HTML preview | In progress. Close after documentation validation, Preview review and PR evidence. |
| 3 | HO-ENV-01 | Canonical environment registry and isolated Sandbox / Production configuration | Blocked until architecture approval and provider/account setup decision. |
| 4 | HO-DB-01 | Neon project, branch isolation, migrations and baseline schema | Blocked until HO-ARCH-01 and environment model are accepted. |
| 5 | HO-DEP-01 | Vercel web project, deployment configuration and worker hosting boundary | Blocked until hosting and worker decisions are resolved. |
| 6 | HO-SEC-01 | Authentication, authorization, secrets, privacy and audit controls | Depends on environment and identity decisions. |
| 7 | HO-TEST-01 | CI, unit, integration, contract, visual and security test foundations | Depends on repository and application skeleton. |
| 8 | HO-REPO-01 | Application skeleton, coding standards and module boundaries | Depends on architecture and test baseline. |
| 9 | HO-BASE-01 | Running application shell and shared domain foundations | Depends on environment, database and security foundations. |
| 10 | HO-SALES-01 | Sales & Product Studio workflow and deterministic recommendation | Requires approved product rules and data. |
| 11 | HO-3D-01 | Approved asset registry and deterministic 3D assembly | Requires licensed manufacturer geometry and material data. |
| 12 | HO-RENDER-01 | Render queue, worker, controlled compositing and artifact storage | Requires renderer and infrastructure selection. |
| 13 | HO-QA-01 | Geometry, dimension, material and visual QA plus human approval | Requires reference assets and acceptance tolerances. |
| 14 | HO-AI-01 | AI orchestration, multilingual intent parsing and provider adapters | Requires provider/security decisions and test fixtures. |
| 15 | HO-INT-01 | External catalog, identity, speech and enterprise integrations | Depends on partner APIs and access approvals. |
| 16 | HO-PILOT-01 | Single-product pilot, Sandbox UAT and controlled release candidate | Requires all pilot evidence and business approval. |

## Current chapter: HO-ARCH-01

### Included

- Architecture baseline for both product experiences.
- Separation of AI interpretation and deterministic product rules.
- Domain entities and proposed API contracts.
- Data ownership and asset provenance.
- Security, privacy and QA boundaries.
- Complete documentation set.
- Standalone HTML architecture preview.

### Excluded

- Application runtime implementation.
- Creation of Vercel / Neon / ElevenLabs resources.
- Production AI credentials or live provider calls.
- Ingestion of manufacturer assets.
- Production rendering or claims of certified geometry.
- Changes to Nexora or YourSauna.

### Definition of Done

- [ ] All 16 required documents exist and are internally consistent.
- [ ] Source requirements are traceable to PRD, brief or HO-P0 audit.
- [ ] Proposed decisions are clearly separated from approved decisions.
- [ ] Standalone HTML preview is checked without external dependencies.
- [ ] GitHub branch contains one coherent chapter commit.
- [ ] One PR is open and reviewed.
- [ ] Vercel Preview is available if a Vercel project is provisioned; otherwise the blocker is explicitly recorded.
- [ ] Sandbox UAT evidence is recorded.
- [ ] Merge readiness and GO / NO-GO decision are documented.

## Change control

A roadmap change requires an explicit decision record. Do not start a later chapter to work around an unresolved blocker in an earlier chapter.

## HO-ARCH-01-R1: Hushfree M product baseline

- [x] Record Hushfree M as first reference product.
- [x] Capture official product facts and pCon UI observations with evidence limits.
- [x] Inventory supplied files and SHA-256 checksums.
- [x] Define AI proposal, protected geometry and deterministic validation boundaries.
- [x] Update documentation and standalone HTML preview.
- [ ] Obtain current manufacturer CAD/3D and formal configuration matrix.
- [ ] Confirm asset rights for processing, derivatives, rendering and customer distribution.
- [ ] Validate CAD units, coordinates, assemblies and dimensional tolerances.
- [ ] Confirm pCon integration options, account rights and export automation.
- [ ] Complete architecture review and Sandbox UAT.

Next chapter remains HO-ENV-01, blocked until HO-ARCH-01 review, asset-rights and evidence gates are accepted.

## HO-ARCH-01 closure evidence

- [x] Static deployment entry point `preview/index.html` added.
- [x] Repository validation script added.
- [x] GitHub Actions validation workflow added for PR and main push.
- [ ] Execute CI and confirm green result after the workflow is recognized by GitHub.
- [ ] Vercel Preview and Sandbox UAT.
- [ ] Technical CAD geometry validation remains a product-asset evidence gate; do not fabricate geometry or mark it approved.

## HO-ENV-01: Environment and deployment foundation

- [x] Provision dedicated Neon project in EU Central.
- [x] Create separate Production and Sandbox branches.
- [x] Create branch-specific least-privilege runtime roles.
- [x] Create Vercel static project in FRA1 and configure Preview/Production variable scopes.
- [x] Verify branch connectivity and role identity on PostgreSQL 18.7.
- [x] Add canonical environment registry and standalone environment HTML preview.
- [ ] Configure production release controls; Vercel deployment policies require Pro and GitHub protection/rulesets are unavailable on current plan.
- [ ] Apply application schema after HO-DB-01.

**Next chapter:** HO-DB-01, persistent domain schema and versioned migrations.

## HO-DB-01: Domain schema and persistence baseline

- [x] Create versioned PostgreSQL domain schema for identity, tenant membership, product catalogue, assets, sessions, leads, configuration, rendering, QA, approvals, integrations and audit.
- [x] Add composite tenant foreign keys and indexes.
- [x] Enable and FORCE RLS on tenant-scoped tables.
- [x] Apply branch-specific least-privilege grants and revoke broad default privileges.
- [x] Seed baseline RBAC role definitions.
- [x] Apply migration to Sandbox first, validate, then apply identical schema to Production.
- [x] Verify schema parity, role grants, RLS visibility and cross-tenant rejection.
- [ ] Implement server-side tenant context establishment and auth membership checks in application API.
- [ ] Add transactional migration runner and integration tests in runtime.

**Next chapter:** HO-SEC-01, server-side security, authentication boundary and tenant-context enforcement.

## HO-SEC-01: Authentication and authorization foundation

- [x] Add server-managed auth session records storing token hashes only.
- [x] Add tenant invitation records with expiry, revocation and one-pending-invite-per-email constraints.
- [x] Enforce invitation writes through tenant-admin/platform-admin RLS policy.
- [x] Apply migration and environment-specific grants to Sandbox first, then Production.
- [x] Validate auth-session self-scope and tenant-admin invitation access in Sandbox.
- [x] Validate 38 tables / 20 FORCE-RLS tables and schema parity across branches.
- [x] Define provider-agnostic OIDC, PKCE, session-cookie, CSRF, CORS, security-header and RBAC contracts.
- [ ] Implement the runtime OIDC callback, cookie/session lifecycle and tenant context in HO-BASE-01.
- [ ] Configure the chosen OIDC provider and credentials after tenant/admin onboarding details are available.

**Next chapter:** HO-BASE-01, application runtime scaffold and integration of the security boundary. Production staff access remains disabled until that chapter is validated.

## HO-BASE-01: Web runtime foundation

- [x] Establish Next.js App Router application in apps/web.
- [x] Pin Next.js 16.4, React 19.3 and Node.js 22.
- [x] Add liveness and read-only database readiness endpoints.
- [x] Verify APP_ENV to branch-specific database role mapping.
- [x] Add safe runtime dashboard and security headers.
- [x] Add unit tests for environment and role mapping.
- [x] Extend CI to install, test and build the application.
- [ ] Integrate authenticated staff session and trusted tenant context.
- [ ] Implement customer kiosk and configurator flows.
- [ ] Provision AI provider, storage and render worker adapters.

**Next chapter:** HO-TEST-01, end-to-end runtime, environment and security validation.
