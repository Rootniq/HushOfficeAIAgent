# Roadmap

## Completed

- HO-GOV-001: project governance and architecture delivery standard.
- HO-ARCH-01: independent architecture baseline, Hushfree M product profile, configurator workflow and asset register.
- HO-ENV-01: dedicated Neon project, Production/Sandbox branches, branch-specific roles, Vercel project and environment variable scopes.
- HO-DB-01: 38-table PostgreSQL schema, migrations 0001/0002, 20 FORCE-RLS tables, tenant composite FKs, environment grants and RBAC seeds.
- HO-SEC-01: auth session/invitation persistence, tenant-admin invitation RLS and provider-agnostic OIDC/security contract.
- HO-BASE-01: Next.js 16.4 runtime, React 19.3, Node 22, health endpoints, security headers, Vercel Preview and Production deployments.

## Active

- HO-TEST-01: browser E2E suite, database invariants, documentation reconciliation, Sandbox/Production regression evidence and preview validation.

## Next

- HO-REPO-01: repository governance, branch rules, required checks and release protections. Current GitHub plan/API limitations must be recorded and mitigated with manual governance.
- HO-BASE-02: implement authenticated staff workspace and kiosk shell, preserving distinct Sales & Product Studio and Enterprise 3D Copilot flows.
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
