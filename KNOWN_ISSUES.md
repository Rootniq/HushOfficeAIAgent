# Known Issues and Release Blockers

## Current

1. OIDC runtime is implemented on the HO-SEC-02 branch, but no provider issuer, client ID/secret, callback URI or staff identity has been configured. Login remains disabled.
2. Migration 0003 and its SECURITY DEFINER functions are part of HO-SEC-02 and require Sandbox application/validation before merge. Production remains unchanged.
3. The web app includes an engineering dashboard plus demo-only customer kiosk and consultant workspace shells. Real authenticated staff operations, persistent customer workflows, product configuration, AI Design Agent and rendering worker remain unimplemented.
4. CSP nonce, same-origin/CSRF checks and database-backed login/callback rate limiting are implemented in HO-SEC-02. Distributed retention cleanup, security event auditing and provider-specific MFA verification remain follow-up items.
5. Manufacturer-approved Hushfree M 3D geometry, current configuration/compatibility matrix and asset rights are not yet validated.
6. pCon API/automation rights are unverified; manual import/export remains the only approved boundary.
7. npm package versions are pinned but package-lock.json is not yet committed. CI/Vercel perform network-enabled installs; reproducible lockfile is still required.
8. Live HTTP invocation of the readiness endpoint has not been independently observed from the authoring environment. CI verifies fail-closed behavior; Vercel build and deployment are READY.
9. Repository is now Public. Rulesets API returned an empty list; branch protection read still returns 403 due integration permission. Verify and configure main ruleset manually.
10. No retention, redaction, backup/restore or incident response runbook is complete.

## Not current issues

- Neon project and database are provisioned.
- Sandbox and Production branches exist.
- Migrations 0001 and 0002 are applied to both branches.
- 38 tables and 20 FORCE-RLS tables exist on both branches.
- Vercel project is configured for apps/web and has Preview/Production deployments.# Known Issues and Release Blockers

## Current

1. OIDC provider is not selected/provisioned. No issuer, client ID, secret, callback URI or staff identity exists.
2. Auth tables and RLS are ready, but runtime callback, secure cookie/session lifecycle and trusted tenant transaction context are not implemented. Staff login remains disabled.
3. The web app is a runtime dashboard only. Customer kiosk, consultant workflow, product configuration, AI Design Agent and rendering worker are not yet implemented.
4. CSP nonce, CSRF, explicit CORS allowlist, distributed rate limiting and structured redacted logs are not yet enforced by runtime.
5. Manufacturer-approved Hushfree M 3D geometry, current configuration/compatibility matrix and asset rights are not yet validated.
6. pCon API/automation rights are unverified; manual import/export remains the only approved boundary.
7. npm package versions are pinned but package-lock.json is not yet committed. CI/Vercel perform network-enabled installs; reproducible lockfile is still required.
8. GitHub branch protection/rulesets were not verifiable through the available API. Manual review/merge governance remains required until configured.
9. No retention, redaction, backup/restore or incident response runbook is complete.

## Verified and closed

- Neon project and database are provisioned.
- Sandbox and Production branches exist.
- Migrations 0001 and 0002 are applied to both branches.
- Both branches have 38 tables and 20 FORCE-RLS tables.
- Schema invariants passed on both branches.
- Vercel project is configured for apps/web with Node 22.x and FRA1 functions.
- GitHub Actions unit/build/browser checks passed.
- Live Vercel Sandbox Preview verified database connectivity, expected Sandbox role and PostgreSQL 18.

## HO-REPO-01 governance limitation

GitHub Free private-repository restrictions prevent enabling branch protection/rulesets through the available GitHub API. The REST API explicitly requires GitHub Pro or a public repository for rulesets; branch protection reads return 403. Compensating controls exist in CODEOWNERS, PR templates and CI, but mandatory server-side review/check enforcement remains blocked until GitHub Pro is enabled. Keep the repository private.

## HO-BASE-02 limitations
- Kiosk and consultant workspace are local demonstrations with synthetic fixtures only.
- No real persistence, staff authentication, tenant context, customer API, live product catalog or consultant notification is available.
- These are deliberate boundaries pending HO-SEC-02 and HO-PROD-01, not defects in the HO-BASE-02 shell.


## Public repository exposure

The repository is Public by owner decision. Never commit original manufacturer CAD/3D files, customer data, credentials, private supplier documents or unapproved assets. The public Git history must be treated as permanently disclosed; rotate any credential if it is ever committed.

## HO-SEC-02 release gates

- Migration 0003 must be applied and verified on Sandbox.
- CI unit/build/local E2E and live Vercel Preview E2E must pass.
- Sandbox UAT and security review must be recorded.
- Provider credentials are intentionally absent; login remains disabled until configured.
- No Production migration or login activation is included in this branch.


## Resolved during HO-SEC-02

- The interactive `/kiosk` route was statically rendered, so Next.js could not inject the per-request CSP nonce into its client scripts. The route now uses dynamic rendering. Strict CSP remains enabled without `unsafe-inline`; local and live E2E suites pass 9/9.
- GitHub Actions originally consumed a stale Preview URL from the pull-request event payload. The PR now uses the stable Vercel branch alias, and run #49 passed live Preview E2E against the latest branch deployment.
