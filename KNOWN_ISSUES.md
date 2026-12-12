# Known Issues and Release Blockers

## Current

1. OIDC provider is not selected/provisioned. No issuer, client ID, secret, callback URI or staff identity exists.
2. Auth tables and RLS are ready, but runtime callback, secure cookie/session lifecycle and trusted tenant transaction context are not implemented. Staff login remains disabled.
3. The web app is a runtime dashboard only. Customer kiosk, consultant workflow, product configuration, AI Design Agent and rendering worker are not implemented.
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
- Vercel project is configured for apps/web and has Preview/Production deployments.
