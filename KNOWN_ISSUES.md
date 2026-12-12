# Known Issues and Release Blockers

## Current

1. OIDC provider is not selected/provisioned. No issuer, client ID, secret, callback URI or staff identity exists.
2. Auth tables and RLS are ready, but runtime callback, secure cookie/session lifecycle and trusted tenant transaction context are not implemented. Staff login remains disabled.
3. The web app includes an engineering dashboard plus demo-only customer kiosk and consultant workspace shells. Real authenticated staff operations, persistent customer workflows, product configuration, AI Design Agent and rendering worker remain unimplemented.
4. CSP nonce, CSRF, explicit CORS allowlist, distributed rate limiting and structured redacted logs are not yet enforced by runtime.
5. Manufacturer-approved Hushfree M 3D geometry, current configuration/compatibility matrix and asset rights are not yet validated.
6. pCon API/automation rights are unverified; manual import/export remains the only approved boundary.
7. npm package versions are pinned but package-lock.json is not yet committed. CI/Vercel perform network-enabled installs; reproducible lockfile is still required.
8. Live HTTP invocation of the readiness endpoint has not been independently observed from the authoring environment. CI verifies fail-closed behavior; Vercel build and deployment are READY.
9. GitHub branch protection/rulesets were not verifiable through the available API. Manual review/merge governance remains required until configured.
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
