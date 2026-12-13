# HushOffice AI Visual Studio

Independent enterprise product for customer qualification, product configuration and governed 3D visualization. HushOffice is architecturally independent from Nexora and YourSauna.

## Current release state

**HO-PROD-01 is merged to main. HO-TEST-02 corrects environment-aware catalogue behavior and Production smoke coverage.** Sandbox contains a Hushfree M draft catalogue record; Production is connected and intentionally empty. The kiosk and consultant workspace remain synthetic demonstrations. OIDC login remains disabled until provider credentials, Sandbox UAT and security review are complete. AI orchestration, a production configurator and rendering workers are not yet active.

## Product modules

- Sales & Product Studio: kiosk, requirements capture, deterministic Rules Engine, product recommendations and consultant handoff.
- Enterprise 3D Copilot: product selection, material/finish/accessory configuration, scene composition and visualization.
- AI Design Agent: typed proposals only; no direct write access to approved product truth or protected geometry.
- Product Intelligence: versioned product catalogue, variants, compatibility rules, assets and provenance.
- Quality & Approval: PASS / REVIEW / FAIL, QA evidence and human approval.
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
- preview: self-contained HTML architecture, environment, database, security, runtime and test previews.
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

- 38 PostgreSQL tables and 20 FORCE-RLS tables in the Production baseline. Sandbox now has 39 tables after HO-SEC-02 migration 0003; Production remains at 38 tables until a separately approved release. The 20 existing FORCE-RLS tables remain unchanged.
- Separate runtime roles and least-privilege grants.
- OIDC Authorization Code + PKCE runtime, secure session lifecycle, tenant membership lookup and server-side tenant context are merged to main. PR validation passed, post-merge Production smoke tests passed, and the Production deployment is READY. No provider credentials are configured, so staff login remains disabled.
- A read-only tenant-scoped sessions endpoint is available behind authenticated membership and RBAC checks. Customer CRUD and write workflows remain disabled.
- The customer kiosk and consultant workspace are demo-only. They use synthetic data and local browser state; do not enter personal or confidential information.

## Documentation

See ARCHITECTURE.md, ROADMAP.md, CHANGELOG.md, DEPLOYMENT.md, API.md, DATABASE.md, SECURITY.md, TESTING.md, USER_GUIDE.md, ADMIN_GUIDE.md, CONTRIBUTING.md, LICENSE.md, TODO.md, DECISIONS.md, KNOWN_ISSUES.md, ENVIRONMENT_REGISTRY.md and AUTHENTICATION.md.

## Validation status

HO-TEST-01 is complete: static/documentation checks PASS, 3 unit tests PASS, Next.js build PASS, 6 local Chromium E2E tests PASS, 6 live Vercel Sandbox Preview E2E tests PASS and read-only database invariants PASS on both Neon branches.

Repository governance and release controls are documented in GOVERNANCE.md. Branch protection/rulesets are unavailable on the current GitHub Free private-repository plan; compensating controls are enforced through CODEOWNERS, PR metadata validation and live environment E2E checks.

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
