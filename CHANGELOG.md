# Changelog

All notable project changes are recorded here. Dates use ISO 8601.

## Unreleased

### HO-ARCH-01 (in progress)
- Added architecture baseline for Sales & Product Studio and Enterprise 3D Copilot.
- Defined service boundaries, data ownership, workflow, asset provenance and quality gates.
- Added proposed domain model and API contracts.
- Added deployment, security, test and user documentation.
- Added standalone architecture preview.
- No application runtime, external infrastructure or production integration has been implemented.

## 2026-12-12

### Repository bootstrap
- Initialized the private GitHub repository with a minimal README.
- Created the dedicated branch \`ho-arch-01/architecture-baseline\`.
- No application code or infrastructure resources were changed by the bootstrap.

## Unreleased / HO-ARCH-01-R1

- Added Hushfree M product baseline and target configurator workflow.
- Documented pCon.box manual workflow observations without assuming API access.
- Added CAD import, product geometry registry, interior configuration, AI design proposal, protected geometry and approval boundaries.
- Added supplied archive inventory with SHA-256 checksums.
- Updated standalone architecture/configurator HTML preview.
- No runtime application, provider integration, database or deployment was created.

## Unreleased / HO-ENV-01

- Provisioned dedicated Neon project `hushoffice-ai-platform` in `aws-eu-central-1` on PostgreSQL 18.
- Created separate `production` and `sandbox` branches and distinct least-privilege runtime roles.
- Configured Vercel `DATABASE_URL` as separate sensitive values for Production and Preview/Development, plus scoped `APP_ENV` markers.
- Added canonical environment registry and standalone environment dashboard.
- Verified both branch connections and runtime role identities.

## Unreleased / HO-DB-01

- Added initial versioned PostgreSQL schema with 36 tables for identity, tenant, product catalogue, asset provenance, sessions, leads, configuration, rendering, QA, approval, integration and audit domains.
- Added tenant RLS policies and forced RLS on 18 tenant-scoped tables.
- Added composite foreign keys to prevent cross-tenant relationship references.
- Added separate Sandbox and Production grants, catalog read-only permissions, protected migration/configuration tables and revoked default grants.
- Seeded six baseline RBAC roles in both branches.
- Applied schema to Sandbox, validated, then applied the same migration to Production.

## Unreleased / HO-SEC-01

- Added auth_sessions and tenant_invitations tables, RLS policies and least-privilege grants.
- Added tenant-admin/platform-admin-only invitation policy at database level.
- Applied migration 0002 to Sandbox and Production and recorded the same migration fingerprint.
- Defined provider-agnostic OIDC + PKCE, session cookie, CSRF, CORS, headers, rate-limit and RBAC controls.
- Added security workflow preview and authentication documentation. No OIDC provider credentials or live staff login were configured.

## Unreleased / HO-BASE-01

- Added Next.js 16.4 / React 19.3 web runtime in apps/web, pinned to Node.js 22.
- Added liveness and read-only database readiness endpoints with branch-role verification.
- Added responsive platform dashboard and runtime health panel.
- Added security response headers and environment/role mapping unit tests.
- Extended GitHub Actions to install dependencies, run tests and build the app.
- OIDC remains disabled; no customer CRUD, AI provider or rendering worker is active.

## Unreleased / HO-TEST-01

- Added Playwright Chromium E2E coverage for liveness, readiness, module dashboard, security headers, robots policy and mobile layout.
- Added live Vercel Sandbox Preview E2E run that verifies the real Neon Sandbox runtime role and PostgreSQL 18.
- Added read-only schema invariant query for both Neon branches.
- Reconciled stale environment/database/deployment/security documentation.
- Added standalone Test Control HTML preview.
- Validation completed: 3 unit tests, 6 local browser tests, 6 live Preview browser tests and both database invariant checks passed.

## Unreleased / HO-REPO-01

- Added CODEOWNERS, pull request template and bug/feature issue templates.
- Added PR metadata governance validation.
- Generalized CI to wait for live Vercel Preview and run Sandbox E2E; main CI waits for Production and runs read-only Production smoke tests.
- Documented GitHub private-repository plan limitation preventing branch protection and rulesets.

## 2026-12-13

### HO-REPO-01 closure
- Merged PR #7 by squash as commit `2d1cb4371155b04afd0bcb9792354781a0844b7a`.
- CI run #40 passed after the main deployment, including read-only Production E2E smoke tests.

### HO-BASE-02
- Added a customer kiosk route at `/kiosk` with requirements capture, review and local-only handoff preview.
- Added a consultant workspace at `/workspace` with synthetic session queue, filters, details and ephemeral notes.
- Added an explicit demo-only security boundary. No authentication, database persistence, customer records or external delivery is enabled.
- Added a self-contained standalone HTML preview at `/ho-base-02-preview.html`.
- Added Playwright coverage for both workflows.


## 2026-12-13 / HO-SEC-02

- Added provider-agnostic OIDC Authorization Code + PKCE runtime with discovery, JWKS verification and strict ID-token claim validation.
- Added encrypted state/nonce/PKCE cookie, secure opaque sessions, token-hash persistence, logout revocation and session rotation on tenant switch.
- Added tenant membership resolution and narrowly scoped SECURITY DEFINER functions, with runtime EXECUTE-only grants.
- Added transaction-local tenant context and a read-only tenant sessions API proof route.
- Added CSRF/same-origin checks, nonce-based CSP and database-backed login/callback rate limiting.
- Added auth unit/E2E coverage and standalone HO-SEC-02 HTML Preview.
- OIDC credentials remain unconfigured; login is disabled until environment configuration is complete.


### HO-SEC-02 validation closure

- GitHub Actions run #50 PASS on the final PR head: 9 unit tests, Next.js build, 9 local Playwright E2E tests and 9 live Sandbox Preview E2E tests.
- Corrected CSP nonce behavior by making the interactive kiosk route dynamically rendered; strict CSP remains enabled without `unsafe-inline`.
- Neon Sandbox migration 0003 and synthetic tenant/session isolation tests PASS. Production remains unchanged.
- PR #9 merged by squash as af86edc32f193bcbed196101eaa121c34466c0e04209e033ed5f103c224f222c.
- GitHub Actions run #51 PASS after merge, including read-only Production E2E smoke tests.
- Vercel Production deployment for the merge commit is READY in FRA1. No runtime errors were reported in the last 24 hours.
- OIDC provider credentials remain absent; login remains disabled. Production migration 0003 was not applied.

### HO-SEC-02 documentation closure

- PR #10 merged as 0acae818c23c820a345ef8362822e7a704b260851ab9d6bee418818b3ef99f4d.
- Reconciled ROADMAP.md, TODO.md, KNOWN_ISSUES.md and authentication/deployment guides; corrected post-merge state and standalone HO-SEC-02 Preview.
- PR validation run #52 PASS, including standalone Preview checks, unit tests, Next.js build, local Playwright and live Sandbox Preview E2E.
- Post-merge run #53 PASS, including read-only Production smoke tests; Production deployment READY in FRA1.


## 2026-12-13 / HO-PROD-01

- Added Hushfree M Product Intelligence page and read-only catalogue APIs.
- Added Sandbox migration 0004 for controlled import batches, audit events and quarantined asset intake.
- Added platform_admin-only SECURITY DEFINER functions for catalogue import, review and asset intake review.
- Seeded Hushfree M as a draft record with pending revision, published dimensions, source-listed finish families and internal protected-component groups.
- Added an explicit REVIEW_REQUIRED compatibility policy. No unverified option combinations are approved.
- Registered supplied images and pCon screenshots by metadata and SHA-256. No binaries were copied to the public repository or application storage.
- Added standalone HO-PROD-01 HTML Preview, Playwright coverage and documentation updates.
- Production schema, Production data, OIDC configuration and existing renderer remain unchanged.


### HO-PROD-01 validation correction
- Corrected the Product Intelligence Playwright scenario to navigate from the default product overview to the material/variant tab before checking UNVERIFIED finish statuses.
- Updated test evidence documentation. No runtime, database or renderer behavior changed.


### HO-PROD-01 audit corrections (2026-12-13)

- Corrected the PL/pgSQL dollar-quote delimiter in the Sandbox catalogue migration source.
- Split shared Neon schema invariants from Sandbox-only catalogue assertions so Production validation does not reference absent Sandbox tables.
- Added a static SQL dollar-quote guard to GitHub Actions.
- Reconciled documentation with the live finding that Sandbox schema objects exist but the 0004 migration-history entry is missing. No Production database, Vercel Production or renderer changes.


### HO-PROD-01 standalone audit preview

- Updated the standalone Product Intelligence Preview with current CI evidence, Sandbox migration-ledger status, Production boundary and merge governance gates.
- Preview remains self-contained and does not connect to runtime services or write data.


### HO-PROD-01 migration-ledger reconciliation (2026-12-13)

- Verified the repository blob SHA convention against existing 0001, 0002 and 0003 migration records.
- Recorded the 0004 migration fingerprint in Neon Sandbox only after confirming the live schema, seed counts, RLS and function grants.
- Shared baseline invariants now pass on Sandbox and Production. All Sandbox-only catalogue assertions pass.
- Production remains unchanged.


## 2026-12-13 / HO-TEST-02

- Corrected environment-aware catalogue E2E expectations: Sandbox contains the Hushfree M draft, while Production is connected but intentionally empty.
- Removed misleading fallback product presentation when the catalogue has no product record.
- Added a standalone HTML Preview showing the distinct Sandbox and Production states.
- Reconciled roadmap, TODO, database, testing, README, known issues and architecture decision records.
- No database migrations, Production writes, OIDC activation or renderer changes.


## HO-AI-01

- Added PL/EN/DE/FR structured design proposal contract and schema validation.
- Added OpenAI Responses API adapter using strict JSON Schema output, bounded product context and provider storage disabled.
- Added deterministic Rules Engine with PASS / REVIEW_REQUIRED / REJECTED outcomes, versioned rule evidence, product-specific option mapping and protected-geometry rejection.
- Added tenant-scoped proposal persistence, review queue, approval decision API and audit-event display using existing tables.
- Added Sandbox-only read-only simulation and standalone HTML Preview.
- Added fail-closed provider/OIDC configuration, role checks, CSRF, payload limits and per-user rate limiting.
- No Neon migration, Production data mutation, renderer change or geometry write.

## HO-3D-01

- Added the interactive /studio workspace with responsive navigation, viewport, scene inspector and design review panel.
- Added a procedural illustrative Three.js scene through React Three Fiber and Drei.
- Added GSAP entrance choreography and Motion for React transitions.
- Added local visual finish presets, speech-to-text enhancement and read-only Sandbox design simulation integration.
- Added explicit protected-geometry guardrails, unit tests and standalone HTML Preview.
- No database migration, Production write, renderer worker or CAD asset upload.


## HO-RESTORE-01 (prepared)

- Added a `/voice` Voice Architect route using the original five-bar HushOffice visual proportions and white entry-screen composition.
- Added browser speech recognition with text fallback, transcript/status states, speech synthesis feedback and Sandbox proposal simulation handoff.
- Added standalone `/ho-restore-01-preview.html`.
- No database migrations, Production writes, geometry mutation or external audio transport.


## Unreleased

### HO-VOICE-02
- Integrate local reactive audio analysis into the existing Voice Architect using five HTML bars and CSS transforms, without SVG.
- Retain browser dictation, text fallback, optional speech synthesis and Sandbox text simulation.
- Add synthetic signal demo, signal metrics, microphone cleanup, keyboard focus styling, reduced-motion handling, E2E coverage and standalone HTML Preview.
- No new API, database migration, audio upload, LiveKit connection or Production mutation.


## HO-ASSET-REGISTRY-02 + PERSONAL PoC WORKSPACE

- Reconciled asset rights metadata with the client's explicit authorization for project use.
- Registered HushFree S/M/L GLB hashes, byte sizes and structural glTF inspection evidence without committing source binaries.
- Extended the existing consultant workspace with Kanban lanes while retaining Inbox and session details.
- Added local browser persistence and a standalone HTML PoC with JSON import/export; no login, API persistence, Neon migration or Production mutation.
- Added the dedicated asset registry/workspace HTML Preview and validation coverage.


## HO-ASSET-REGISTRY-02-R1 (validation correction)

- Corrected the consultant workspace E2E path to use the current Inbox and session-detail navigation.
- Scoped standalone HTML Preview assertions to unique Kanban lanes and card-title elements to eliminate strict-mode ambiguity.
- Kept the application UI, renderer, API, database schema and Production state unchanged.
- Refreshed CI validation evidence against the final Vercel Preview; results pending.


### HO-ASSET-REGISTRY-02-R1 follow-up
- Scoped the moved Kanban card assertion by its synthetic record ID after CI identified another valid card in the destination lane.


## HO-BRAND-01
- Aligned application surfaces, controls, navigation, active states and standalone previews with official HushOffice 2026 Dark Blue (`#0F3C64`) and Dark Red (`#643137`) identity colors.
- Added shared brand tokens and documented the separation between UI theme colors and product finish colors.
