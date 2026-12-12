# Roadmap

## Completed

- HO-GOV-001: project governance and architecture delivery standard.
- HO-ARCH-01: independent architecture baseline, Hushfree M product profile, configurator workflow and asset register.
- HO-ENV-01: dedicated Neon project, Production/Sandbox branches, branch-specific roles, Vercel project and environment variable scopes.
- HO-DB-01: 38-table PostgreSQL schema, migrations 0001/0002, 20 FORCE-RLS tables, tenant composite FKs, environment grants and RBAC seeds.
- HO-SEC-01: auth session/invitation persistence, tenant-admin invitation RLS and provider-agnostic OIDC/security contract.
- HO-BASE-01: Next.js 16.4 runtime, React 19.3, Node 22, health endpoints, security headers, Vercel Preview and Production deployments.

## Completed

- HO-TEST-01: 3 unit tests, 6 local Playwright E2E tests, 6 live Sandbox Preview E2E tests and database invariants on both branches.
- HO-REPO-01: PR #7 merged; CI run #39 PASS; main deployment READY; post-merge CI run #40 PASS including read-only Production smoke tests.

## Active

- HO-BASE-02: customer kiosk and consultant workspace presentation shells, local demo workflows, responsive UI, standalone preview and documentation.

## Next

- HO-SEC-02: OIDC provider registration, callback, secure session lifecycle, trusted tenant context and RBAC runtime. Requires an approved identity provider and credentials.
- HO-SEC-02: OIDC provider registration, callback, secure session lifecycle, tenant context and RBAC runtime. Requires provider tenant and credentials.
- HO-PROD-01: manufacturer catalogue, product revision, Hushfree M configuration matrix and approved 3D assets.
- HO-AI-01: schema-constrained AI Design Agent and deterministic RulesEngine integration.
- HO-3D-01: protected geometry scene assembly, visualization and QA.
- HO-RENDER-01: isolated rendering worker, queue, artifacts and approval pipeline.

## Release rule

One chapter = one branch, one PR, one final Preview, one validation cycle. Sandbox first, then Production only after schema parity and UAT. No production customer data until authenticated tenant context and retention controls are active.# Roadmap

## Completed

- HO-GOV-001: project governance and architecture delivery standard.
- HO-ARCH-01: independent architecture baseline, Hushfree M product profile, configurator workflow and asset register.
- HO-ENV-01: dedicated Neon project, Production/Sandbox branches, branch-specific roles, Vercel project and environment variable scopes.
- HO-DB-01: 38-table PostgreSQL schema, migrations 0001/0002, 20 FORCE-RLS tables, tenant composite FKs, environment grants and RBAC seeds.
- HO-SEC-01: auth session/invitation persistence, tenant-admin invitation RLS and provider-agnostic OIDC/security contract.
- HO-BASE-01: Next.js 16.4 runtime, React 19.3, Node 22, health endpoints, security headers, Vercel Preview and Production deployments.
- HO-TEST-01: 3 unit tests, 6 local Playwright E2E tests, 6 live Vercel Sandbox Preview E2E tests, read-only schema invariants on both branches and documentation reconciliation.

## Next

- HO-REPO-01: repository governance, branch rules, required checks and release protections. Current GitHub plan/API limitations must be recorded and mitigated with manual governance.
- HO-BASE-02: implement authenticated staff workspace and kiosk shell, preserving distinct Sales & Product Studio and Enterprise 3D Copilot flows.
- HO-SEC-02: OIDC provider registration, callback, secure session lifecycle, tenant context and RBAC runtime. Requires provider tenant and credentials.
- HO-PROD-01: manufacturer catalogue, product revision, Hushfree M configuration matrix and approved 3D assets.
- HO-AI-01: schema-constrained AI Design Agent and deterministic RulesEngine integration.
- HO-3D-01: protected geometry scene assembly, visualization and QA.
- HO-RENDER-01: isolated rendering worker, queue, artifacts and approval pipeline.

## Release rule

One chapter = one branch, one PR, one final Preview, one validation cycle. Sandbox first, then Production only after schema parity and UAT. No production customer data until authenticated tenant context and retention controls are active.

## HO-REPO-01: repository governance (active)

- [x] Add CODEOWNERS, PR template and issue templates.
- [x] Add PR metadata validator for HO- title, ho- branch, required sections and Preview URL.
- [x] Generalize CI to test live Sandbox Preview on PRs and read-only Production after main deployment.
- [x] Document current GitHub merge settings and plan/API limitations.
- [ ] Enable server-enforced branch protection and required checks after GitHub Pro upgrade.
- [ ] Retire the superseded ho-env-01/environment-baseline branch in GitHub UI.

## HO-REPO-01 closure

- [x] PR #7 merged by squash as `2d1cb4371155b04afd0bcb9792354781a0844b7a`.
- [x] CI run #39 PASS on final PR commit.
- [x] Main deployment READY on merge commit.
- [x] Post-merge CI run #40 PASS, including read-only Production smoke tests.
- [ ] Server-enforced branch protection remains unavailable on the current GitHub Free private-repository plan. This is a platform limitation, not an open code defect.

## HO-BASE-02

- [x] Customer kiosk presentation shell and requirements capture.
- [x] Summary review and explicit demo consent gate.
- [x] Local-only handoff preview, no server transmission.
- [x] Consultant workspace with synthetic session queue and filters.
- [x] Session detail and ephemeral note interaction.
- [x] Responsive styling and standalone HTML preview.
- [x] Playwright coverage for both workflows.
- [ ] Real staff/customer workflows remain gated on HO-SEC-02.

## Next sequence

1. HO-SEC-02: OIDC provider registration, callback, secure session lifecycle, trusted tenant context and RBAC runtime. Requires an approved identity provider and credentials.
2. HO-PROD-01: manufacturer catalogue, product revision, Hushfree M configuration matrix and approved 3D assets. Requires manufacturer-approved geometry, current product data and asset rights.
3. HO-AI-01: schema-constrained AI Design Agent and deterministic RulesEngine integration.
4. HO-3D-01: protected geometry scene assembly, visualization and QA.
5. HO-RENDER-01: isolated rendering worker, queue, artifacts and approval pipeline.
