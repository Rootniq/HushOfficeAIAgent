# Deployment and Environments

**Status:** target deployment model. No HushOffice deployment currently exists.

## 1. Current verified state (12 December 2026)

- GitHub repository exists and is initialized.
- No Vercel project named HushOffice was found.
- No Vercel HushOffice deployment was found.
- No dedicated HushOffice Neon project was found in the two audited organizations.
- No HushOffice ElevenLabs agent was found.
- No deployment credentials or environment values have been created by this chapter.

## 2. Target topology

| Component | Target |
|---|---|
| Source control | Private GitHub repository |
| Web Studio | Vercel project |
| Lightweight API | Vercel only where execution limits and security fit |
| Durable database | One controlled Neon project, isolated Sandbox and Production branches |
| Binary assets | Approved object storage provider, decision pending |
| Rendering | Separate worker infrastructure, provider pending |
| AI / speech | Server-side adapters with separate Sandbox and Production credentials |

## 3. Environment separation

Maintain a canonical environment variable registry containing name, purpose, type, requiredness, owning service, exposure classification and environment availability. The registry stores no secret values.

Expected groups (names are illustrative until the registry is approved):

- Application: \`APP_ENV\`, \`APP_BASE_URL\`.
- Database: \`DATABASE_URL\`.
- AI provider: server-side provider key and model configuration.
- Object storage: bucket / container and server-side credentials.
- Rendering: queue endpoint, worker endpoint and renderer profile.
- Identity: issuer / tenant / client configuration where enabled.
- Observability: server-side telemetry endpoint and sampling configuration.

Never place server secrets in \`NEXT_PUBLIC_*\` variables, static HTML, browser bundles, logs or source control.

## 4. Sandbox and Production

- Use separate credentials and endpoints.
- Sandbox must not be able to write to Production data.
- Production secrets must not be available to Preview builds.
- Neon branches must be logically isolated and migrations applied through the approved migration workflow.
- Vercel Preview deployments must bind only to Sandbox resources.
- Production deployment requires a separately approved release.
- Do not use another product's database or storage.

## 5. Git and Vercel delivery

1. Work on one chapter branch.
2. Complete local review and documentation.
3. Push one coherent chapter commit (or the chapter's final commit set) only after completion.
4. Open one PR to \`main\`.
5. Produce one final Vercel Preview for that PR / chapter.
6. Run CI and Preview validation.
7. Complete Sandbox UAT and attach evidence.
8. Merge only after GO decision.
9. Production deployment is a separate controlled release step.

Do not trigger a new Preview for every small local edit. Avoid repeated pushes and redundant deployments.

## 6. Rendering worker

Do not run long, memory-intensive high-resolution rendering as a default Vercel serverless function. Use a separate worker with controlled CPU / GPU, memory, timeout, queue, retry, cancellation and artifact upload behavior.

## 7. Rollback and recovery

- Web: promote the last known-good deployment or roll back the deployment alias.
- Database: use Neon branch recovery / restore and forward-fix migrations; destructive rollback is not assumed safe.
- Assets: retain immutable versions and checksums; restore the previous approved asset reference.
- Rendering: preserve job inputs and renderer profile to allow controlled retry.
- Secrets: rotate compromised credentials and invalidate dependent sessions.

Exact provider-specific commands and runbooks are deferred until the infrastructure chapter provisions the services.

## Static architecture preview

The standalone entry point is `preview/index.html`. It has no build step or external runtime dependencies. The Vercel project should use repository root directory `preview`, no framework, and serve the directory as static output. Preview deployments only; do not promote to Production until the application and release gates are approved.

## HO-ENV-01 provisioned environments

Vercel project `hushoffice-ai-visual-studio` uses `preview/` as its static root and FRA1 for future functions. Git integration automatically deploys pushes; use one completed commit per chapter. The Vercel Hobby plan does not expose deployment policy controls, so production-branch deployments cannot be selectively disabled through the available project API. A main merge may publish the static preview page, not the application runtime.

Neon project `hushoffice-ai-platform` (PostgreSQL 18.7, `aws-eu-central-1`) contains `production` and `sandbox` branches. Vercel Production `DATABASE_URL` points to `hushoffice_prod_app` on Production. Preview and Development `DATABASE_URL` point to `hushoffice_sandbox_app` on Sandbox. Exact connection strings are stored as sensitive Vercel variables only.

Run `python3 scripts/validate_preview.py` for repository/preview structure checks. Database connectivity has been verified independently against both branches. Schema migrations are not yet present; do not treat an empty database as application-ready.

## HO-BASE-01 runtime deployment

Vercel project `hushoffice-ai-visual-studio` now targets `apps/web`, framework Next.js, Node.js 22.x, `npm install`, `npm run build`, function region FRA1. Production environment uses `APP_ENV=production` and the Production Neon runtime role; Preview/Development use `APP_ENV=sandbox` and the Sandbox runtime role. Values remain in Vercel sensitive environment variables.

Runtime endpoints: `/api/health` is liveness; `/api/health/ready` performs a read-only database query and confirms the current role matches the configured environment. It returns no database host, username, password, SQL error or connection string. A 503 is expected when environment configuration is missing or inconsistent.

Local run: Node 22, copy `.env.example` to `.env.local`, use only Sandbox DATABASE_URL, run `npm install`, `npm test`, `npm run build`, then `npm run dev` from `apps/web`.
