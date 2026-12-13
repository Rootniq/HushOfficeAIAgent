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

## Next implementation chapter

### HO-PROD-01: Manufacturer Catalogue & Hushfree M Configuration Matrix (IMPLEMENTATION MERGED, RELEASE GATES OPEN)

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

1. HO-TEST-02: environment-aware catalogue and release-state reconciliation.
2. HO-AI-01: schema-constrained AI Design Agent and deterministic RulesEngine integration.
3. HO-3D-01: protected geometry scene assembly, visualization and QA.
4. HO-RENDER-01: isolated rendering worker, queue, artifacts and approval pipeline.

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

- PR #13 remains open and draft. Application build, unit tests, local browser E2E and live Sandbox Preview E2E are passing.
- Sandbox catalogue objects, seed data and 0004 migration-history entry are reconciled. Shared invariants pass on both branches and Sandbox-only assertions pass.
- Migration source delimiter, branch-aware database test boundaries and standalone Preview status have been corrected in the same HO-PROD-01 PR.
- GitHub `main` remains unprotected with no active rulesets. Neon Production branch protection is unavailable on the current plan. Formal human review remains pending.
- HO-AI-01 must not start until PR #13 is reviewed, branch governance is addressed and HO-PROD-01 is explicitly closed.


## HO-TEST-02 current increment (2026-12-13)

- Correct the Production E2E expectation: a healthy Production database may legitimately return an empty product catalogue. Sandbox must retain the Hushfree M draft assertion.
- The catalogue UI must never substitute static Hushfree M facts when no database product record exists. It must distinguish database unavailable from connected-but-empty.
- Reconcile documentation to Sandbox 42 public tables / 23 FORCE-RLS tables / migrations 0001-0004 and Production 38 / 20 / migrations 0001-0002.
- No Neon Production schema/data changes, no OIDC activation and no renderer changes.

## HO-PROD-01 closure interpretation

Implementation is merged. Sandbox catalogue governance is present and the draft seed is retained. Manufacturer compatibility, product revision, CAD geometry, asset rights and authenticated administrator UAT remain evidence/release gates. These are not treated as blockers to contract-first HO-AI-01 work, but they continue to block manufacturer-certified recommendations, geometry claims and publication.
