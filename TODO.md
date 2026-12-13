# Backlog

## HO-ARCH-01

- [x] Initialize private GitHub repository.
- [x] Create chapter branch.
- [x] Inspect supplied HO-P0 audit, PRD, brief and prototypes.
- [ ] Complete architecture and domain contract review.
- [ ] Validate all 16 required documents.
- [ ] Validate standalone HTML preview without external network dependencies.
- [ ] Create one coherent chapter commit on the chapter branch.
- [ ] Open one PR.
- [ ] Configure Vercel Preview when a project is provisioned.
- [ ] Complete Sandbox UAT and record evidence.
- [ ] Record GO / NO-GO.

## Blocking inputs

- [ ] Official manufacturer CAD / GLB for one representative product.
- [ ] Official product dimensions and construction drawings.
- [ ] Approved color and material library.
- [ ] Equipment catalog and compatibility matrix.
- [ ] Brand visual guidelines and approved reference renders.
- [ ] Written asset rights / license evidence.
- [ ] Named owner for product rules and technical acceptance.
- [ ] Hosting, object storage and rendering worker decisions.
- [ ] AI provider and data-processing approval.
- [ ] Retention periods and identity requirements.

## Later chapters

See [ROADMAP.md](ROADMAP.md) for sequencing. Do not begin environment, database or application implementation while HO-ARCH-01 is still open.

## HO-ARCH-01-R1 product evidence backlog

- [ ] Obtain manufacturer-approved Hushfree M CAD/GLB/FBX and current revision.
- [ ] Obtain written rights for processing, conversion, rendering and customer distribution.
- [ ] Validate DWG layers, units, origin, scale, assemblies and geometry in isolated tooling.
- [ ] Obtain authoritative component IDs, finish codes and variant definitions.
- [ ] Obtain formal furniture/accessory compatibility and clearance rules.
- [ ] Confirm pCon API/export capabilities, contractual permissions and stable IDs.
- [ ] Define dimensional tolerances and visual QA acceptance with product owner.
- [ ] Validate interior placement and technical/service zones.
- [ ] Implement schema-constrained AI proposals only after evidence and architecture gates.

## HO-ENV-01 follow-up

- [ ] Configure GitHub branch protection/rulesets when the plan/API permits.
- [ ] Upgrade Vercel plan or choose a supported release-control pattern before production application releases.
- [ ] Add app-specific auth, AI, storage and render-worker variables only when those adapters are implemented.
- [ ] Add database schema and RLS policies in HO-DB-01.
- [ ] Evaluate pooled Neon connections before enabling high-concurrency serverless database access.

## HO-DB-01 follow-up

- [ ] Implement server-side transaction wrapper that sets `app.tenant_id` and `app.user_id` only after auth and membership checks.
- [ ] Add auth provider identity mapping and secure membership bootstrap.
- [ ] Add automated migration runner with checksum verification and transactional rollback.
- [ ] Add DB integration tests for every tenant-scoped table and cross-tenant foreign key.
- [ ] Add retention/redaction policies for conversation messages and PII.
- [ ] Add backup/restore and point-in-time recovery runbook.
- [ ] Evaluate pooled connection URLs and serverless connection limits before production traffic.

## HO-SEC-01 follow-up

- [ ] Select and provision the OIDC tenant/provider (Microsoft Entra ID is a candidate, not yet approved/configured).
- [ ] Add server callback with PKCE S256, state, nonce, issuer/audience/signature checks.
- [ ] Implement secure __Host- session cookie and hashed session token persistence.
- [ ] Implement transaction wrapper that maps verified OIDC subject to app_users, checks membership/role, then sets app.user_id and app.tenant_id.
- [ ] Add CSRF, same-origin CORS, CSP, HSTS and rate-limiter middleware in the application runtime.
- [ ] Add session rotation, revocation, invitation expiry and one-time acceptance integration tests.
- [ ] Configure MFA requirement based on provider claims and organization policy.

## HO-BASE-01 follow-up

- [ ] Generate and commit a reproducible npm lockfile when a network-enabled build environment is available.
- [ ] Implement OIDC callback/session lifecycle and transaction-local tenant context.
- [ ] Add CSP nonce handling and runtime CSRF/CORS enforcement.
- [ ] Add distributed rate limiting and structured redacted logs.
- [x] Build demo-only customer kiosk and consultant workspace shells (HO-BASE-02).\n- [ ] Build the Hushfree M configurator after manufacturer data and approved assets are available.
- [ ] Add product catalogue import and asset storage adapters.
- [ ] Add rendering queue/worker and QA publication gate.

## HO-TEST-01 closure follow-up

- [ ] Generate and commit package-lock.json from a network-enabled build environment.
- [ ] Add automated backup/restore and retention validation.
- [ ] Configure GitHub branch rules when repository plan/API supports it.

## HO-REPO-01 follow-up

- [ ] Upgrade private repository owner to GitHub Pro, if approved, then enable main branch ruleset with PR review, required CI, conversation resolution and force-push denial.
- [ ] Delete superseded ho-env-01/environment-baseline branch from GitHub after final confirmation.
- [ ] Restrict repository merge methods to squash only and enable delete-branch-on-merge when repository administration access permits.

## HO-BASE-02 closure checks
- [x] Customer kiosk route and requirements capture.
- [x] Summary review and explicit demo consent gate.
- [x] Local-only handoff preview with no server transmission.
- [x] Consultant workspace with synthetic session queue and filters.
- [x] Session detail and ephemeral note interaction.
- [x] Responsive styling and standalone HTML preview.
- [x] Playwright coverage for kiosk and consultant flows.
- [ ] HO-SEC-02: OIDC, trusted tenant context and RBAC runtime before real staff/customer data.


## HO-SEC-02 follow-up

- [x] Apply migration 0003 to Neon Sandbox and record its SHA-256 in `schema_migrations`.
- [x] Run synthetic identity/session/tenant isolation SQL tests and clean fixtures.
- [x] Complete unit tests, Next.js build and local E2E; live Preview E2E is being rerun against the stable branch alias.
- [ ] Complete Sandbox UAT with a provisioned test identity provider and finalize the operational security review.
- [ ] Provision the approved OIDC provider and credentials in Vercel after the runtime is accepted.
- [ ] Plan Production migration and login activation as a separately approved release.
- [ ] Add scheduled retention cleanup for expired `auth_rate_limits` rows.
