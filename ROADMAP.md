# Roadmap

## Product direction

HushOffice AI Visual Studio is an independent product. Nexora and YourSauna are not runtime dependencies. Reuse is limited to separately approved patterns and components.

## Completed implementation chapters

- HO-GOV-001: project governance and architecture delivery standard.
- HO-ARCH-01: independent architecture baseline, Hushfree M product profile, configurator workflow and asset register.
- HO-ENV-01: dedicated Neon project, Production/Sandbox branches, branch-specific roles, Vercel project and environment scopes.
- HO-DB-01: PostgreSQL domain schema, migrations 0001/0002, 20 FORCE-RLS tables, tenant composite FKs, environment grants and RBAC seeds.
- HO-SEC-01: authentication/session and invitation schema, tenant-admin invitation RLS and provider-agnostic OIDC security contract.
- HO-BASE-01: Next.js 16.4 runtime, React 19.3, Node 22, health endpoints, security headers and Vercel environments.
- HO-TEST-01: unit/build/browser validation, live Sandbox Preview checks and database invariants.
- HO-REPO-01: PR #7 merged; CI run #40 passed after merge, including read-only Production smoke tests.
- HO-BASE-02: customer kiosk and consultant workspace demo shells, responsive UI, standalone preview and documentation.
- HO-SEC-02: OIDC runtime, secure sessions, trusted tenant context, runtime RBAC and auth security controls implemented and merged by PR #9 as af86edc32f193bcbed196101eaa121c34466c0e04209e033ed5f103c224f222c.
- HO-PROD-01: PR #13 merged; Sandbox catalogue governance and Hushfree M draft seed, with Production unchanged.
- HO-TEST-02: PR #15 merged; environment-aware empty Production catalogue and post-merge E2E closure.
- HO-AI-01: structured proposal adapter, deterministic Rules Engine and tenant-scoped approval queue merged.
- HO-3D-01: interactive Studio with protected illustrative scene and existing renderer merged.
- HO-RESTORE-01 and HO-VOICE-02: Voice Architect entry and local reactive five-bar visualizer merged.

## HO-SEC-02 release record

- PR #9: MERGED.
- Feature-branch validation: GitHub Actions run #50 SUCCESS, 9/9 unit tests, Next.js build PASS, 9/9 local Playwright E2E and 9/9 live Sandbox Preview E2E.
- Post-merge validation: GitHub Actions run #51 SUCCESS after HO-SEC-02 implementation merge; documentation closure PR #10 merged after PR run #52 SUCCESS and post-merge run #53 SUCCESS, including read-only Production smoke tests.
- Vercel Production deployment for current main commit 0acae818c23c820a345ef8362822e7a704b260851ab9d6bee418818b3ef99f4d: READY in FRA1.
- Neon Sandbox: migration 0003 applied, 39 tables, 20 FORCE-RLS tables; synthetic identity/session/tenant isolation tests PASS and fixtures removed.
- Neon Production: unchanged at 38 tables, migrations 0001/0002 and 20 FORCE-RLS tables. Sandbox and Production catalogue tables currently contain zero rows.
- OIDC provider credentials are not configured. Login remains disabled and fail-closed.
- Sandbox UAT with a provisioned test identity provider and final operational security review remain release gates.
- Production migration 0003 and login activation require a separate release approval.

## Active operational release gates

1. HO-SEC-02-R: provision a test OIDC provider, complete Sandbox UAT and record operational security review.
2. Keep Production login disabled until the provider, identity provisioning, environment secrets, migration approval and UAT gates are satisfied.
3. Maintain Production schema at migrations 0001/0002 until separate approval for migration 0003.

These are operational release gates, not unfinished implementation tasks in PR #9.

## HO-PROD-01 implementation record

### HO-PROD-01: Manufacturer Catalogue & Hushfree M Configuration Matrix (MERGED, RELEASE GATES OPEN)

Scope:
- Establish the manufacturer product catalogue and product revision lifecycle.
- Populate the Hushfree M product profile from verified manufacturer sources.
- Define configuration dimensions, component identifiers, finishes, accessories and options.
- Implement deterministic compatibility rules and validation outcomes.
- Register approved geometry, material and reference assets with provenance, hashes, units, coordinate system, accuracy class and usage rights.
- Add controlled import, review and approval workflow for manufacturer data.
- Provide a standalone HTML Preview of the catalogue and configuration workflow.
- Update technical and user documentation.

Entry conditions:
- Inspect supplied HushOffice files and the existing ASSET_REGISTER.md inventory.
- Separate source-provided facts from assumptions and unverified values.
- Confirm which supplied files are available in the working environment.
- Quarantine source CAD and unapproved assets; do not commit originals to this public repository.
- Do not claim manufacturer-accurate geometry until the geometry and rights are validated.

Out of scope:
- Rebuilding the existing renderer.
- Activating OIDC or changing Production authentication.
- Generative changes to protected product geometry.
- Production database migration without a separately approved release.

## Subsequent sequence

1. HO-3D-01: protected geometry scene assembly, visualization and QA.
2. HO-RENDER-01: isolated rendering worker, queue, artifacts and approval pipeline.
3. HO-OPS-01: OIDC activation, authenticated Sandbox UAT, backup/restore and operational controls.

## Repository and release controls

- One chapter = one feature branch, one PR, one final Preview and one validation cycle.
- Sandbox first. Production only after schema parity, UAT and explicit release approval.
- Branch protection is not currently confirmed as server-enforced. CODEOWNERS, PR metadata validation, CI and manual merge governance are compensating controls, not equivalent to branch protection.
- Preserve historical feature branches unless their deletion is explicitly approved.

## Documentation baseline

The required root documents are present: README.md, ARCHITECTURE.md, ROADMAP.md, CHANGELOG.md, DEPLOYMENT.md, API.md, DATABASE.md, SECURITY.md, TESTING.md, USER_GUIDE.md, ADMIN_GUIDE.md, CONTRIBUTING.md, LICENSE.md, TODO.md, DECISIONS.md and KNOWN_ISSUES.md. Supporting documents include AUTHENTICATION.md, ENVIRONMENT_REGISTRY.md, ASSET_REGISTER.md and CONFIGURATOR_WORKFLOW.md.

## HO-PROD-01 implementation state (2026-12-13)

- Branch: `ho-prod-01/manufacturer-catalogue`.
- Sandbox migration 0004 adds catalogue import governance and quarantined asset intake. Production remains at migrations 0001/0002.
- Hushfree M is seeded as a draft record with pending revision and published source dimensions.
- Source-listed material and finish families are registered as unverified. No manufacturer compatibility combinations are inferred.
- Canonical internal component groups protect enclosure, door, glazing, acoustic, technical and mounting interfaces.
- Controlled import, batch review and asset review APIs are implemented behind platform_admin RBAC and CSRF.
- OIDC is not configured. Authenticated import and approval UAT remains blocked until the provider and test identity are provisioned.
- Asset bytes are not uploaded to object storage. Rights remain unknown; approval is blocked until storage and rights evidence exist.
- Standalone Preview and runtime catalogue UI are included.
- Production, renderer, OIDC configuration and production migration history remain unchanged.


## HO-PROD-01 audit status (2026-12-13)

- PR #13 merged into main as commit bc4a730230d6b5f32491bf21c0c221f06def8f400c2940262f2d981c1049622c.
- Owner-authorized waiver of formal GitHub review and missing server-enforced branch protection was recorded. This is a compensating control, not a branch-protection equivalent.
- Sandbox contains the Hushfree M draft and migration 0004. Production remains at migrations 0001/0002 with no HUSHFREE-M record.

## HO-TEST-02 closure (2026-12-13)

- PR #15 merged into main as commit a92d9cbb6dc535a13f18a6783771f8db53fba5207268493ec88aa06d41410cd9.
- Post-merge GitHub Actions run #73 SUCCESS, including Production smoke E2E. Vercel Preview and Production deployments are READY.
- Production catalogue API returns HTTP 200 with an empty products array. The catalogue UI renders a connected-but-empty state.
- Neon counts remain Sandbox 42 tables / 23 FORCE-RLS / migrations 0001-0004; Production 38 / 20 / migrations 0001-0002. No Production migration or data write occurred.

## HO-AI-01 implementation status (2026-12-13)

- Current increment implements typed intent proposals, OpenAI Responses adapter, deterministic Rules Engine, tenant-scoped proposal persistence, human approval queue, API contracts, tests and standalone Preview.
- Live provider activation, OIDC credentials and authenticated UAT remain deferred configuration tasks. Missing configuration fails closed.
- Manufacturer compatibility, product revision approval, CAD geometry, asset rights and renderer remain external evidence/release gates. The implementation must not claim manufacturer-certified output or modify protected geometry.

## HO-PROD-01 closure interpretation

Implementation is merged. Sandbox catalogue governance is present and the draft seed is retained. Manufacturer compatibility, product revision, CAD geometry, asset rights and authenticated administrator UAT remain evidence/release gates. These are not treated as blockers to contract-first HO-AI-01 work, but they continue to block manufacturer-certified recommendations, geometry claims and publication.

## HO-3D-01 implementation chapter

**Status:** implementation branch created from main; full UI/UX and demo geometry scope approved.

- Add a dedicated /studio workspace without replacing existing kiosk, consultant, catalogue or AI Agent routes.
- Use React Three Fiber 9 with React 19, Three.js and Drei for an illustrative protected scene.
- Use GSAP for scoped entrance choreography and Motion for React for state transitions.
- Add local-only visual finish presets, camera orbit, viewport modes, responsive inspector and optional browser speech input.
- Reuse the existing Sandbox deterministic simulation and AI Design Agent approval boundary.
- Keep manufacturer CAD, geometry editing, persistence, rendering worker and Production changes out of scope.
- Deliver a self-contained HTML preview, tests and synchronized documentation.


## HO-RESTORE-01: Conversational Showroom Experience

**Status:** merged and superseded by HO-VOICE-02 unified Voice Architect; standalone Preview retained.

- Restore the reference white HushOffice Voice Architect entry experience and five-bar visual identity.
- Provide browser speech input, editable text fallback, transcript/status feedback and browser speech synthesis.
- Route user intent through the existing Sandbox-only design proposal simulation. Keep Rules Engine and Human Approval boundaries intact.
- Preserve the existing `/studio` React Three Fiber renderer and geometry guardrails.
- Deliver `/ho-restore-01-preview.html` as a standalone UI demonstration.
- Live agent transport, audio upload, persistent configuration, parametric manufacturer geometry, rendering workers and manufacturer-certified assets remain deferred.


## HO-VOICE-02: Unified Reactive Voice Architect

**Status:** merged in PR #21 as commit `b483f1e`; CI run #92 passed.

- PR #20 is the implementation base; local audio analysis and synthetic demo behavior are integrated from PR #19.
- Replace the SVG visualizer with five native HTML bars animated through CSS transforms.
- Preserve Voice Architect speech recognition, text fallback, optional speech synthesis and the existing Sandbox simulation boundary.
- Require explicit microphone activation, local-only processing, deterministic cleanup and reduced-motion behavior.
- Deliver E2E tests, standalone HTML Preview and synchronized documentation.
- LiveKit connectivity, audio upload, persistence and Production changes remain out of scope.


## HO-ASSET-REGISTRY-02 + PERSONAL PoC WORKSPACE

- Extend the existing ASSET_REGISTER and Product Intelligence metadata with HushFree S/M/L GLB manifest entries and client-confirmed project-use rights.
- Preserve source binaries outside the public repository; no DB migration or Production mutation.
- Add Kanban status lanes to the existing consultant workspace while retaining its Inbox and session-detail flow.
- Persist PoC board state and consultant notes locally; no login or customer API.
- Deliver a self-contained HTML preview with JSON import/export and update technical/user documentation and tests.
- Geometry status remains structural-only until units, transform conventions and dimensions are compared against authoritative drawings.


## HO-ASSET-REGISTRY-02-R1: CI & Preview Validation Closure

**Status:** implementation correction committed; final CI and live Preview validation pending.

- Corrected the legacy consultant workspace E2E path to match the current Inbox/session-detail control.
- Scoped standalone Preview assertions to unique Kanban lane/card-title elements.
- No application behavior, UI, renderer, API, database or Production changes.
- Merge remains NO-GO until the new GitHub Actions run and live Vercel Sandbox Preview E2E pass.


### HO-ASSET-REGISTRY-02-R1 follow-up
- Final E2E refinement scopes the destination-lane assertion to the moved DEMO-1042 card; CI closure remains pending.


## HO-BRAND-01: HushOffice Brand Identity Integration
- Apply official HushOffice 2026 RGB palette across dashboard, Studio, Voice Architect, Design Agent, workspace and standalone previews.
- Preserve 3D product finish swatches and semantic status meaning.
- Deliver contrast and responsive visual checks; update documentation.


## HO-AI-VISUAL-01: Source-grounded AI visual workflow (ACTIVE, 2026-12-21)

- Source of truth: client-supplied CAD/DWG/3DS/MAX/RFA/ADSKLIB/GLB and product references recorded in `ASSET_SOURCE_INVENTORY.md` and `ASSET_REGISTER.md`. Synthetic product geometry is not acceptable.
- Existing React Three Fiber renderer and Voice Architect remain. No renderer rewrite, worker, queue or additional service is approved.
- Private Neon Sandbox Object Storage is the target for original source assets. GitHub stores metadata/hashes only. Production remains unchanged.
- Current branch: `ho-ai-visual-01/voice-geometry-image-flow`.
- Current gate: source inventory and hash manifest prepared; binary upload and read-after-write verification remain blocked by missing binary upload capability in the connected Neon tool and failed storage endpoint DNS from the execution runtime.
- Next: complete private binary transfer; validate CAD/GLB correspondence and units; connect actual GLB assets to the existing renderer; integrate server-side image generation using real references; test with provider mocks; update standalone Preview and run one Vercel Preview validation.
- Exit criteria: no synthetic product geometry in the customer path; model selection backed by validated source mapping; private asset fetch works; generated image is a presentation output, not proof of dimensional certification; no paid provider calls in automated tests.
