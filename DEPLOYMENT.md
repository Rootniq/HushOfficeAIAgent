# Deployment

## Vercel project

- Project: hushoffice-ai-visual-studio.
- Repository: Rootniq/HushOfficeAIAgent.
- Root directory: apps/web.
- Framework: Next.js 16.4.
- Node.js: 22.x.
- Build: npm install, npm run build.
- Functions region: FRA1.
- Preview target: Sandbox environment.
- Production target: Production environment.

## Environment variables

| Variable | Preview / Development | Production |
|---|---|---|
| APP_ENV | sandbox | production |
| DATABASE_URL | Neon Sandbox runtime role | Neon Production runtime role |

DATABASE_URL is sensitive and stored only in Vercel. Do not commit .env files, expose values with NEXT_PUBLIC_ or use Production credentials locally.

OIDC runtime callback/session handling is implemented and merged. Variables remain intentionally unset. Do not enable staff login until a provider is provisioned, Sandbox UAT and operational security review pass, and a separate release approval is recorded.

## Local run

Node.js 22 is required.

From apps/web:
1. Copy .env.example to .env.local.
2. Set APP_ENV=sandbox.
3. Add the Sandbox DATABASE_URL.
4. Run npm install.
5. Run npm test.
6. Run npm run build.
7. Run npm run dev.

For browser tests, run npx playwright install chromium and npm run test:e2e.

## Health endpoints

- GET /api/health: liveness.
- GET /api/health/ready: read-only database connection, role mapping and PostgreSQL major check.

A 503 response is expected when environment or database configuration is missing or incorrect. The route does not return sensitive connection details.

## Standalone previews

The preview directory contains independent HTML pages for architecture, environment, database, security, runtime and test control. These are documentation/demo artifacts, not the deployable application root.

## Release and rollback

Each chapter is delivered through one PR and one final Preview. Validate CI, Preview, database branch mapping and Sandbox UAT before merge. Main merges deploy to the Vercel Production target. Keep the previous READY deployment as rollback candidate; use Vercel rollback/promotion only after confirming the target and current production state.

Vercel Hobby does not expose all deployment protection controls. GitHub branch rulesets/protection were not verifiable through the available API. Until upgraded/configured, enforce manual review and merge governance. Do not treat Preview READY as Production approval.

## Production regression

On pushes to main, GitHub Actions waits for the Vercel Production status to become READY and runs the same read-only Playwright E2E suite against https://hushoffice-ai-visual-studio.vercel.app. It verifies APP_ENV=production, Production database role mapping, PostgreSQL 18, security headers, noindex and responsive dashboard. No customer data is created or modified.

## HO-BASE-02 Preview

The standalone UI artifact is served by Next.js from `apps/web/public/ho-base-02-preview.html` at `/ho-base-02-preview.html`. It is self-contained and does not load external scripts, fonts or images. The application routes `/kiosk` and `/workspace` are included in the Vercel Preview build, but remain demo-only.


## HO-SEC-02 identity configuration

Vercel environment variable names are reserved but intentionally unset until the identity provider is provisioned:

- `OIDC_ISSUER_URL`
- `OIDC_CLIENT_ID`
- `OIDC_CLIENT_SECRET` (sensitive)
- `OIDC_CLIENT_AUTH_METHOD` (`client_secret_basic` default; `client_secret_post` when required by the provider)
- `OIDC_REDIRECT_URI` (must exactly match `/api/v1/auth/callback`)
- `OIDC_SCOPES` (default `openid profile email`)
- `AUTH_SESSION_SECRET` (sensitive, at least 32 bytes, unique per environment)
- `AUTH_REQUIRE_MFA` (`true` only when the provider emits a verifiable MFA `amr`/`acr` claim)

Never put these values in GitHub, `.env.example`, HTML Preview, client bundles or logs. Preview uses Sandbox only. Production OIDC remains disabled until provider configuration and release approval. Migration 0003 must be applied and verified on Sandbox before any Production migration.


## HO-SEC-02 validated Preview

The stable Vercel branch alias for the merged HO-SEC-02 branch is https://hushoffice-ai-visual-studio-git-ho-sec-5df3b6-rootniqs-projects.vercel.app. The standalone identity runtime preview is available at /ho-sec-02-preview.html. GitHub Actions run #50 validated the final PR Preview with 9/9 live Playwright E2E tests. PR #9 was merged as af86edc32f193bcbed196101eaa121c34466c0e04209e033ed5f103c224f222c; post-merge run #51 passed the read-only Production smoke tests and the matching Vercel Production deployment is READY. The branch alias is retained as a historical feature Preview.


## HO-PROD-01 Sandbox release

Migration 0004 is applied to Neon Sandbox only. The Sandbox schema has 42 public tables and 23 FORCE-RLS tables. Production remains at migrations 0001/0002, 38 tables and 20 FORCE-RLS tables. Do not apply 0004 to Production as part of this chapter.

Vercel Preview uses the existing Sandbox environment scope. The `/catalogue` route and `/ho-prod-01-preview.html` are deployed through the existing Git-connected project. No new Vercel project or Production environment change is required. OIDC remains disabled until a test provider and credentials are provisioned.


## HO-PROD-01 migration-ledger release gate

The HO-PROD-01 Sandbox migration is now reconciled: the live schema, seed state and `schema_migrations` entry match the corrected repository migration fingerprint. The migration-ledger gate is closed for Sandbox. Production remains unchanged at migrations 0001/0002; no Production promotion is authorized by this PR.


## HO-AI-01 environment configuration

Optional live provider variables for the Next.js runtime:

- `AI_PROVIDER=openai`
- `AI_MODEL=<approved model identifier>`
- `OPENAI_API_KEY=<secret>`

Store the API key only as a Vercel Sensitive Environment Variable. Never expose it through `NEXT_PUBLIC_*`, repository files or Preview HTML. The provider is considered configured only when all three values are present. OIDC variables and tenant provisioning remain separately required for authenticated proposal generation and approval. Do not configure or activate these credentials as part of this code increment.

Sandbox simulation requires `APP_ENV=sandbox` and an available Sandbox catalogue revision. The simulation endpoint returns 404 outside Sandbox and never persists a proposal. Production remains fail-closed when no product revision exists.

No database migration or Production database change is required for HO-AI-01. The implementation uses existing configurations, design_proposals and approval_events tables.

## HO-3D-01 Preview

The Studio is available at /studio in the Sandbox Preview. The self-contained HTML review artifact is /ho-3d-01-preview.html. It has no external runtime dependencies and uses illustrative CSS geometry for environments where WebGL is unavailable.

The new scene dependencies are pinned in apps/web/package.json. React Three Fiber 9 is paired with React 19.3. The WebGL scene is dynamically imported on the client. Vercel Preview remains connected to the existing Sandbox environment; Production deployment and environment variables are not changed by this chapter.

The Studio's speech recognition requires explicit user activation and browser microphone permission. The application Permissions-Policy permits microphone access only to the same origin. Text input remains available when speech recognition is unsupported or permission is denied.


## HO-RESTORE-01 deployment notes

The `/voice` route is part of the existing Next.js application and uses the existing Sandbox simulation endpoint. No environment variable or database migration is added. Preview validation must confirm the route and `/ho-restore-01-preview.html` are available on the PR deployment. Production remains unchanged until a separately approved merge.


## HO-ASSET-REGISTRY-02 Preview and personal PoC

The feature branch Preview uses the existing Vercel Git integration and Sandbox environment. The standalone page is `/ho-asset-registry-02-preview.html`; it is a self-contained HTML document with no external runtime dependencies. The consultant board uses localStorage and does not call Neon or customer/session APIs. The standalone page persists in the browser profile and exports/imports JSON for manual transfer. A local `file://` page cannot assume same-origin access to application APIs; no API credentials or tokens are embedded in the HTML.

No environment variable, Vercel project, Neon migration, Production schema/data change or source binary upload is required.
