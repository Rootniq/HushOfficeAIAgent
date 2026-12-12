# Environment Configuration Registry

**Registry ID:** HO-ENV-01-REG · **Version:** 1.0 · **Status:** provisioned baseline, runtime adoption pending · **Verified:** 2026-12-12

## Sources of truth
This file is the canonical registry of environment variable names, scope, classification and status. Vercel Project Environment Variables is the secret/value store. Neon is the database infrastructure source of truth. Git contains names and non-secret defaults only. Sandbox and Production values remain separate.

## Provisioned Neon infrastructure
| Property | Value |
|---|---|
| Project | hushoffice-ai-platform |
| Project ID | soft-wave-99374557 |
| Organization | Rootniq |
| Region | aws-eu-central-1 |
| PostgreSQL | 18.7 |
| Database | hushoffice |
| Production branch | production, br-raspy-meadow-bhvz2l40 |
| Sandbox branch | sandbox, br-mute-wind-bhpolefe |
| Migration/admin role | hushoffice_owner |
| Production runtime role | hushoffice_prod_app, read_write on public |
| Sandbox runtime role | hushoffice_sandbox_app, read_write on public |

The two branches are separate endpoints in one controlled Neon project. Both currently have an empty application schema. Sandbox was created from the clean Production branch before application data or migrations existed.

## Provisioned Vercel project
| Property | Value |
|---|---|
| Project | hushoffice-ai-visual-studio |
| Project ID | prj_XR1RhIMqVoyuDPoHHHcwxdVsXgYx |
| Team | rootniq's projects, Hobby |
| Git repository | Rootniq/HushOfficeAIAgent |
| Root directory | preview |
| Framework | none / static |
| Output directory | . |
| Function region | fra1 |
| Preview SSO protection | disabled for reviewable static previews |
| Deployment policy controls | unavailable on Hobby; API returned pro_plan_required |

Git integration automatically deploys pushes. Keep one coherent commit per chapter and avoid partial pushes. Merge to main may create a Production deployment of the static preview. This is not a production application release.

## Canonical environment variable registry
| Variable | Type | Sandbox targets | Production target | Status |
|---|---|---|---|---|
| APP_ENV | plain | sandbox, Preview + Development | production | CONFIGURED |
| DATABASE_URL | sensitive | Neon sandbox branch, sandbox app role | Neon production branch, production app role | CONFIGURED |

### Reserved, not configured
| Variable | Type | Purpose | Activation gate |
|---|---|---|---|
| AUTH_SESSION_SECRET | sensitive | Session signing | Auth implementation |
| AI_PROVIDER | plain | Server-side AI adapter selection | Provider selection |
| AI_API_KEY | sensitive | AI provider credential | Provider contract and key |
| ELEVENLABS_API_KEY | sensitive | Speech adapter | Approved voice scope and key |
| STORAGE_PROVIDER | plain | Asset storage adapter | Storage architecture |
| STORAGE_ENDPOINT | plain | Storage endpoint | Storage provisioned |
| STORAGE_BUCKET | plain | Asset bucket | Bucket provisioned |
| STORAGE_ACCESS_KEY_ID | sensitive | Storage access identity | Least-privilege storage role |
| STORAGE_SECRET_ACCESS_KEY | sensitive | Storage secret | Least-privilege storage role |
| RENDER_WORKER_URL | sensitive | Rendering worker endpoint | Worker provisioned |
| RENDER_WORKER_TOKEN | sensitive | Worker authentication | Worker identity configured |
| PUBLIC_APP_URL | plain | Canonical application URL | Application routing |
| LOG_LEVEL | plain | Runtime log threshold | Runtime implementation |
| SENTRY_DSN | sensitive | Error monitoring | Monitoring selected |

Do not add provider variables before the relevant adapter and data-processing scope are approved. Do not expose server variables through NEXT_PUBLIC_*.

## Environment mapping
| Runtime environment | Vercel scope | APP_ENV | DATABASE_URL destination |
|---|---|---|---|
| Local Development | Development | sandbox | Neon sandbox branch |
| Vercel Preview | Preview | sandbox | Neon sandbox branch |
| Production | Production | production | Neon production branch |

Preview and Development share the Sandbox database branch. Production receives only the Production branch connection string. Vercel values are stored as sensitive secrets and are intentionally not reproduced here.

## Database role policy
- hushoffice_owner is reserved for controlled schema administration and migrations, never web runtime.
- hushoffice_sandbox_app is branch-specific, least-privilege read/write on hushoffice.public.
- hushoffice_prod_app is a distinct branch-specific, least-privilege read/write role on Production.
- Runtime credentials are not interchangeable. Do not copy one branch's connection string to the other environment.
- RLS, table grants and tenant policies must be added with the first application schema before customer data is stored.

## Operational rules
1. Add a variable to this registry before creating it in Vercel.
2. Use the same key across environments; vary only secret value and target scope.
3. Use sensitive/encrypted for credentials, never plain.
4. Verify target scopes after every update.
5. Rotate credentials in the provider first, then update Vercel, redeploy and verify.
6. Do not log full connection strings or secrets.
7. Do not use Production data in Sandbox.
8. Keep database migrations in version control and apply to Sandbox first.
9. Promote schema changes only after tests pass.
10. No Production application rollout until a separate release decision.

## Verification evidence
- Neon project and both branches list as ready.
- Read-only metadata checks and SELECT current_database(), current_user, current_setting('server_version') succeeded independently on both branches using their dedicated runtime roles.
- Both returned PostgreSQL 18.7.
- Vercel contains two sensitive DATABASE_URL entries with disjoint targets and two plain APP_ENV entries with matching scopes.
- No secret values are included in Git or this registry.
- Application schema currently has no user tables. No migration has been applied.

## Known platform constraints
- GitHub branch-protection read returned 403; rulesets are unavailable on the current GitHub plan.
- Vercel deployment policy controls returned 403 pro_plan_required on Hobby. Automatic Git deployments remain active.
- Neon rejected custom suspend-timeout and extended audit-log settings; provider defaults remain.
- The Vercel Production target may publish the static preview after main merges; the application runtime is not yet implemented.

## HO-DB-01 schema state

- Migration version `0001_initial_domain_schema` is applied to both `production` and `sandbox` branches.
- Both branches contain 36 application tables and 18 tables with RLS enabled and forced.
- Structural schema comparison is identical; only branch-specific runtime-role ACL names differ.
- Six baseline RBAC role definitions are seeded in both branches.
- No tenant, customer, lead, session or product records are seeded.
- Runtime roles have least-privilege table grants; default privileges for future tables/sequences are revoked and must be explicitly granted by each later migration.
- Tenant RLS context is not yet wired to an application API. See HO-SEC-01 before enabling live tenant operations.

## HO-SEC-01 reserved identity variables

The following variables are registered but not configured. Do not enable staff login until all required values are supplied and validated.

| Variable | Type | Purpose | Status |
|---|---|---|---|
| OIDC_ISSUER_URL | plain | Exact OIDC issuer URL | PENDING provider selection |
| OIDC_CLIENT_ID | plain | OIDC application client ID | PENDING provider registration |
| OIDC_CLIENT_SECRET | sensitive | OIDC confidential client secret | PENDING provider registration |
| OIDC_REDIRECT_URI | plain | Exact callback URL | PENDING app routing |
| OIDC_SCOPES | plain | Requested OIDC scopes | PENDING provider policy |
| AUTH_SESSION_SECRET | sensitive | Session cookie signing/encryption key | PENDING runtime implementation |
| AUTH_SESSION_TTL_SECONDS | plain | Absolute session lifetime | PENDING security defaults |
| AUTH_ALLOWED_EMAIL_DOMAINS | plain | Optional organization domain allowlist | PENDING business policy |
| AUTH_REQUIRE_MFA | plain | Require provider MFA claim | PENDING security policy |

HO-SEC-01 migration 0002 is applied to both branches. The database now contains 38 tables and 20 FORCE-RLS tables, including auth_sessions and tenant_invitations. No OIDC secrets or provider credentials have been stored.

## HO-BASE-01 runtime configuration

- Vercel root directory: `apps/web`.
- Framework: Next.js 16.4 / React 19.3.
- Node.js: 22.x.
- Build: `npm install` then `npm run build`.
- Runtime region: FRA1.
- Existing APP_ENV and DATABASE_URL mappings are unchanged: Preview/Development → Sandbox; Production → Production.
- No OIDC variables have been populated. The app deliberately reports staff authentication as disabled.
- Readiness route verifies the expected branch-specific runtime role and PostgreSQL major 18 without exposing database identity or secrets.
