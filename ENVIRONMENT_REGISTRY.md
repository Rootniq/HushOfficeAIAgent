# Environment Configuration Registry

**Last verified:** 2026-12-13  
**Status:** provisioned, branch-separated, application runtime deployed. Secret values intentionally omitted.

## GitHub

| Property | Value |
|---|---|
| Repository | Rootniq/HushOfficeAIAgent |
| Visibility | Public |
| Default branch | main |
| Chapter workflow | One feature branch / one PR / one Preview |
| Required CI | GitHub Actions validation workflow |
| Branch protection | Not verified through available API permissions |

## Vercel

| Property | Value |
|---|---|
| Project | hushoffice-ai-visual-studio |
| Project ID | prj_XR1RhIMqVoyuDPoHHHcwxdVsXgYx |
| Root directory | apps/web |
| Framework | Next.js 16.4 |
| Node.js | 22.x |
| Build command | npm run build |
| Install command | npm install |
| Function region | FRA1 |
| Preview | Sandbox target |
| Production | Production target |
| Plan | Hobby |

## Neon

| Property | Value |
|---|---|
| Project | hushoffice-ai-visual-studio |
| Project ID | soft-wave-99374557 |
| Database | hushoffice |
| PostgreSQL | 18.7 |
| Region | EU Central |
| Production branch | br-raspy-meadow-bhvz2l40 |
| Sandbox branch | br-mute-wind-bhpolefe |

GitHub Actions run #50 validated the stable Vercel Preview alias with 9/9 live E2E tests. Post-merge run #51 passed the Production smoke suite and the Vercel Production deployment for merge commit af86edc32f193bcbed196101eaa121c34466c0e04209e033ed5f103c224f222c is READY.

## Runtime variables

| Variable | Type | Preview / Development | Production | Status |
|---|---|---|---|---|
| APP_ENV | plain | sandbox | production | configured |
| DATABASE_URL | sensitive | Sandbox runtime role | Production runtime role | configured |

The runtime readiness route verifies that APP_ENV maps to the expected branch role and PostgreSQL major 18. The connection string is server-only.

## Reserved identity variables

| Variable | Type | Status |
|---|---|---|
| OIDC_ISSUER_URL | plain | not configured |
| OIDC_CLIENT_ID | plain | not configured |
| OIDC_CLIENT_SECRET | sensitive | not configured |
| OIDC_CLIENT_AUTH_METHOD | plain | client_secret_basic (default) |
| OIDC_REDIRECT_URI | plain | not configured |
| OIDC_SCOPES | plain | not configured |
| AUTH_SESSION_SECRET | sensitive | not configured |
| AUTH_SESSION_TTL_SECONDS | plain | reserved |
| AUTH_ALLOWED_EMAIL_DOMAINS | plain | reserved |
| AUTH_REQUIRE_MFA | plain | reserved |

Microsoft Entra ID is a candidate provider, not an active integration.

## Reserved integration variables

AI provider, speech/voice, object storage, rendering queue, observability and email delivery variables are not configured. Add names and types here before provisioning; never commit secret values.

## Environment rules

- Preview/Development never use Production DATABASE_URL.
- Production never uses Sandbox DATABASE_URL.
- No secret is prefixed NEXT_PUBLIC_.
- No secrets in Git, static HTML previews, CI logs or browser bundles.
- Database owner credentials are migration-only; runtime uses branch-specific application roles.
- New tables/sequences receive no automatic runtime grants; migrations must explicitly grant access.

## Repository governance

- Repository visibility changed to Public on 2026-12-13.
- Rulesets API returned an empty list. Branch protection read returned 403 due connected integration permissions; no server-enforced rule is assumed until manually verified.
- Compensating controls: CODEOWNERS, PR template, governance metadata validator, CI, live Sandbox Preview E2E and read-only Production E2E.
- Stable Production alias: https://hushoffice-ai-visual-studio.vercel.app.


### HO-SEC-02 Preview

- Stable branch alias: `https://hushoffice-ai-visual-studio-git-ho-sec-5df3b6-rootniqs-projects.vercel.app`.
- Standalone preview: `/ho-sec-02-preview.html`.
- Final PR head: 557ff00f8edf4c844eef8fcefd3b0c650036408a2cc98fc9b2bb0488e8ff03d3.
- PR #9 merged as af86edc32f193bcbed196101eaa121c34466c0e04209e033ed5f103c224f222c.
- GitHub Actions run #50: SUCCESS, live Preview E2E 9/9; run #51: SUCCESS, post-merge Production smoke tests PASS.
