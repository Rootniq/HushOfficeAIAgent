# HushOffice AI Visual Studio

Independent enterprise product for customer qualification, product configuration and governed 3D visualization. HushOffice is architecturally independent from Nexora and YourSauna.

## Current release state

**HO-PROD-01, HO-TEST-02, HO-AI-01, HO-3D-01, HO-RESTORE-01 and HO-VOICE-02 are merged. HO-ASSET-REGISTRY-02 is the current feature increment.** Sandbox contains a Hushfree M draft catalogue record; Production is connected and intentionally empty. The kiosk and consultant workspace remain synthetic demonstrations. The AI Design Agent now has a structured proposal adapter, deterministic Rules Engine, tenant-scoped persistence and human approval queue. OpenAI and OIDC credentials remain deferred configuration. The interactive 3D configurator and rendering workers remain outside HO-AI-01.

## Product modules

- Sales & Product Studio: kiosk, requirements capture and consultant handoff.
- Enterprise 3D Copilot: planned protected-geometry scene assembly, scene composition and visualization. The interactive 3D workflow is not active in HO-AI-01.
- AI Design Agent: PL/EN/DE/FR intent capture, schema-constrained proposals, OpenAI Responses adapter, deterministic validation and human review queue. No direct writes to catalogue truth or protected geometry.
- Product Intelligence: versioned product catalogue, variants, compatibility rules, assets and provenance.
- Quality & Approval: PASS / REVIEW_REQUIRED / REJECTED, rule-version evidence and tenant-scoped human approval.
- Rendering Workers: isolated asynchronous rendering, not provisioned yet.

## Technology

- Next.js 16.4 App Router, React 19.3, Node.js 22.x.
- Vercel, functions in FRA1.
- Neon PostgreSQL 18.7, one dedicated project with separate Sandbox and Production branches.
- Server-side Neon HTTP driver for read-only readiness.
- Playwright Chromium E2E, Node.js unit tests, SQL schema invariants.

## Repository layout

- apps/web: deployable Next.js runtime.
- database/migrations: versioned PostgreSQL migrations.
- database/grants: environment-specific runtime permissions.
- database/seeds: static RBAC role definitions.
- database/tests: read-only schema invariant checks.
- preview: self-contained HTML architecture, environment, database, security, runtime, test and module previews, including HO-AI-01.
- scripts: repository/preview validation.
- docs at repository root: architecture, API, database, security, deployment, testing and operating guides.

## Local development

Requirements: Node.js 22 and npm.

1. Copy apps/web/.env.example to apps/web/.env.local.
2. Use only the dedicated Neon Sandbox DATABASE_URL.
3. Set APP_ENV=sandbox.
4. From apps/web run npm install, npm test, npm run build and npm run dev.
5. For browser E2E, install Chromium with npx playwright install chromium and run npm run test:e2e.

Never use Production credentials locally. Do not expose DATABASE_URL through NEXT_PUBLIC variables.

## Runtime endpoints

- GET /api/health: liveness and safe environment/authentication state.
- GET /api/health/ready: read-only Neon connectivity, expected branch-role and PostgreSQL major verification.

The readiness endpoint returns no database host, name, username, password, connection string or raw SQL error. It returns 503 when configuration is absent or mismatched.

## Environment mapping

- Vercel Preview and Development: APP_ENV=sandbox, Neon Sandbox runtime role.
- Vercel Production: APP_ENV=production, Neon Production runtime role.
- Database secrets are stored only in Vercel sensitive environment variables.

## Security state

- 38 PostgreSQL tables and 20 FORCE-RLS tables in the Production baseline. Sandbox has 42 tables and 23 FORCE-RLS tables after migrations 0001-0004; Production remains at 38 tables and 20 FORCE-RLS tables with migrations 0001/0002.
- Separate runtime roles and least-privilege grants.
- OIDC Authorization Code + PKCE runtime, secure session lifecycle, tenant membership lookup and server-side tenant context are merged to main. PR validation passed, post-merge Production smoke tests passed, and the Production deployment is READY. No provider credentials are configured, so staff login remains disabled.
- A read-only tenant-scoped sessions endpoint is available behind authenticated membership and RBAC checks. Customer CRUD and write workflows remain disabled.
- The customer kiosk and consultant workspace are demo-only. They use synthetic data and local browser state; do not enter personal or confidential information.

## Documentation

See ARCHITECTURE.md, ROADMAP.md, CHANGELOG.md, DEPLOYMENT.md, API.md, DATABASE.md, SECURITY.md, TESTING.md, USER_GUIDE.md, ADMIN_GUIDE.md, CONTRIBUTING.md, LICENSE.md, TODO.md, DECISIONS.md, KNOWN_ISSUES.md, ENVIRONMENT_REGISTRY.md and AUTHENTICATION.md.

## Validation status

HO-TEST-01 is complete. HO-TEST-02 is merged and post-merge validated by GitHub Actions run #73, including Production smoke E2E. HO-AI-01 unit, API and browser tests are included in this increment; live provider UAT remains deferred until OIDC and OpenAI credentials are provisioned.

Repository governance and release controls are documented in GOVERNANCE.md. Server-enforced main branch protection is not configured. Owner-authorized PR merges, CODEOWNERS, PR metadata validation, CI and live environment E2E are compensating controls, not equivalent to branch protection.

## HO-BASE-02: Staff Workspace & Kiosk

- Customer kiosk: `/kiosk`, requirements capture, review and local-only handoff preview.
- Consultant workspace: `/workspace`, synthetic session queue, filters, session details and ephemeral notes.
- Standalone preview: `/ho-base-02-preview.html`.
- OIDC login activation, customer persistence and live consultant delivery are not enabled. The OIDC runtime is present but fails closed without provider configuration.


## HO-SEC-02: OIDC Runtime & Trusted Tenant Context (merged)

- OIDC Authorization Code + PKCE, discovery, JWKS signature verification (RS256/ES256), issuer/audience/nonce/time checks and optional MFA claim enforcement.
- Opaque `__Host-ho_session` cookie, SHA-256 token hash persistence, 30-minute idle timeout, 8-hour absolute lifetime, logout revocation and session rotation on tenant switch.
- Active identity and tenant membership are resolved through narrowly scoped SECURITY DEFINER functions. Application queries use transaction-local `app.user_id` and `app.tenant_id`.
- Login remains fail-closed until issuer, client credentials, callback URI and a 32-byte `AUTH_SESSION_SECRET` are configured in Vercel. No real user or tenant fixtures are seeded.
- Standalone preview: `/ho-sec-02-preview.html`.


## HO-SEC-02 validation record

- HO-SEC-02 PR #9 merged, documentation closure PR #10 merged. PR validation run #50 passed the full 9/9 live Sandbox Preview suite; post-merge runs #51 and #53 passed read-only Production smoke tests. Vercel Production is READY on main commit 0acae818c23c820a345ef8362822e7a704b260851ab9d6bee418818b3ef99f4d.
- Node.js unit tests: 9/9 PASS.
- Next.js production build: PASS.
- Local Playwright Chromium E2E: 9/9 PASS.
- Live Vercel Sandbox Preview E2E: 9/9 PASS.
- Neon Sandbox migration 0003 and tenant-isolation checks: PASS; temporary fixtures removed.
- Stable Preview alias: `https://hushoffice-ai-visual-studio-git-ho-sec-5df3b6-rootniqs-projects.vercel.app`.
- PR #9 implementation merged as af86edc32f193bcbed196101eaa121c34466c0e04209e033ed5f103c224f222c; PR #10 documentation closure merged as 0acae818c23c820a345ef8362822e7a704b260851ab9d6bee418818b3ef99f4d. Vercel Production deployment for current main is READY in FRA1. Production database remains unchanged at migrations 0001/0002; OIDC login is disabled until provider configuration, Sandbox UAT and security review are complete.


## HO-PROD-01: Product Intelligence

The first source-backed product record is **Hushfree M**. The Sandbox catalogue contains a draft product, a pending revision, published source dimensions, source-listed finish families, internal protected-component groups, a review-required compatibility policy and quarantined asset metadata. No catalogue record is promoted as a manufacturer-certified configuration.

- Runtime catalogue page: `/catalogue`
- Read API: `GET /api/v1/catalogue/products` and `GET /api/v1/catalogue/products/{modelCode}`
- Standalone preview: `/ho-prod-01-preview.html`
- Product source: https://hushoffice.com/pl/produkty/hushfree-m/

Import and review endpoints are protected by OIDC, platform_admin RBAC, same-origin and CSRF controls. OIDC is not configured, so write operations remain fail-closed. Production database and renderer are unchanged.


## HO-TEST-02 environment boundary

- Sandbox: 42 public tables, 23 FORCE-RLS tables, migrations 0001-0004 and one Hushfree M draft record.
- Production: 38 public tables, 20 FORCE-RLS tables, migrations 0001-0002 and no Hushfree M record.
- A connected empty Production catalogue is a valid state. `/catalogue` shows an explicit empty state rather than invented fallback product facts.
- Standalone preview: `/ho-test-02-preview.html`.


## HO-AI-01: AI Design Agent and governed approval

- Runtime UI: `/design-agent`.
- API: `POST /api/v1/design/proposals`, `GET /api/v1/design/proposals`, `POST /api/v1/design/proposals/{proposalId}/decision`.
- Sandbox-only deterministic simulation: `POST /api/v1/design/proposals/simulate`.
- Proposal contract is strict JSON Schema, localized PL/EN/DE/FR and rejects unknown fields.
- Rules Engine evaluates product/revision status, active versioned compatibility rules, product-scoped option mapping and protected geometry.
- Outcomes: PASS, REVIEW_REQUIRED or REJECTED. Human approval is permitted only for a persisted PASS proposal.
- Tenant-scoped writes use existing configurations, design_proposals and approval_events tables. No migration is introduced.
- The provider adapter uses OpenAI Responses API structured output with `store=false`; this does not replace provider-side retention and data-processing review.
- Live provider and OIDC credentials are intentionally not configured in this increment. Missing configuration fails closed.
- The 3D renderer, geometry mutation and manufacturer-certified recommendations are not part of HO-AI-01.
- Standalone preview: `/ho-ai-01-preview.html` and `preview/ho-ai-01-preview.html`.


## HO-TEST-02 closure

PR #15 is merged. Post-merge GitHub Actions run #73 passed, including Production smoke E2E. Vercel Preview and Production are READY. Production catalogue API returns HTTP 200 with an empty products array and the UI displays an explicit empty state. Neon Production remains unchanged at 38 tables, 20 FORCE-RLS tables and migrations 0001/0002.

## HO-3D-01: 3D Studio Experience

HO-3D-01 adds the interactive /studio workspace. The UI uses Motion for React for state-driven interface transitions, GSAP for scoped entrance choreography, and Three.js through React Three Fiber with Drei controls for the browser scene. The standalone preview is available at /ho-3d-01-preview.html.

The scene is explicitly illustrative and is not manufacturer CAD. Material swatches are local visual presets only. No configuration persistence, catalogue writes, renderer jobs or production mutations are enabled. Design review calls the existing Sandbox-only deterministic simulation endpoint; human approval remains in the existing AI Design Agent workflow at /design-agent.

The microphone feature uses browser speech recognition only after an explicit user action. The browser may request microphone permission. No audio is uploaded by the Studio UI.


## HO-RESTORE-01: Voice Architect

- Runtime UI: `/voice`, with the original white HushOffice entry composition and five-bar visual identity.
- Browser speech recognition is user initiated; text entry remains available as fallback. Optional speech synthesis reads the simulation response.
- Requests use the existing Sandbox-only design proposal simulation endpoint. No raw audio upload, persistent configuration or geometry mutation is introduced.
- Continue to the existing `/studio` React Three Fiber workspace after review.
- Standalone preview: `/ho-restore-01-preview.html`.


## HO-VOICE-02: Unified Reactive Voice Architect

The `/voice` route combines browser speech recognition, text fallback, optional speech synthesis and a local reactive audio visualizer. The five-bar HushOffice identity is implemented with HTML elements and CSS transforms, not SVG. Web Audio API analyzes microphone input only after an explicit user action. A synthetic demo works without microphone access. Audio is not uploaded and no LiveKit room or agent connection is created. The standalone preview is `/ho-voice-02-preview.html`.


## HO-ASSET-REGISTRY-02 + PERSONAL PoC WORKSPACE

- Source materials supplied for this project are authorized for project use by the client (`RIGHTS_CONFIRMED_BY_CLIENT`). This records the client's instruction, not an external legal opinion or blanket redistribution license.
- Asset manifest: `apps/web/public/asset-registry-manifest.json`; original CAD/GLB binaries remain outside the public repository.
- GLB S/M/L containers passed structural glTF 2.0 inspection. Units, scale, coordinate orientation and manufacturer dimensional fidelity remain unverified.
- Consultant `/workspace` retains its existing Inbox and session details and adds Kanban. Local status and note changes persist in browser localStorage; data remains synthetic and is not written to Neon.
- Standalone PoC: `/ho-asset-registry-02-preview.html`. It works without the Next.js runtime and supports local persistence plus JSON import/export.


## Brand identity
The UI follows the supplied HushOffice 2026 identity assets. Digital brand colors: Dark Blue `#0F3C64` (Pantone 655 U) and Dark Red `#643137` (Pantone 7421 U), with white/black logo variants. Blue is the primary interaction color; red is a restrained secondary accent and semantic emphasis. Product-finish colors in the 3D model remain product data, not UI theme tokens.
