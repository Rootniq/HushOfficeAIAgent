# Security

## Current controls

- Dedicated HushOffice Neon project; Sandbox and Production branches.
- Separate branch-specific runtime roles; owner role reserved for migrations.
- 20 tenant-scoped tables with RLS enabled and FORCE RLS.
- Composite tenant foreign keys.
- Catalog read-only runtime grants, append-only audit, protected migration/integration/environment tables.
- Default grants revoked for future tables/sequences.
- auth_sessions stores token hashes only; tenant_invitations stores invitation token hashes only.
- Tenant invitation policy requires active tenant_admin/platform_admin membership.
- Next.js server-only database module; DATABASE_URL is never exposed to client components.
- Health/readiness endpoints are read-only, no-store and redact raw DB errors.
- Response headers include HSTS, nosniff, X-Frame-Options DENY, strict Referrer-Policy, restrictive Permissions-Policy, COOP and CORP.
- Runtime is noindex; staff login and customer data routes are disabled.

## Identity and authorization

Staff identity boundary is provider-agnostic OIDC Authorization Code + PKCE S256. Microsoft Entra ID is a candidate based on the brief's Microsoft 365 context, not a configured provider. The MVP demo role selector is not production authentication.

After provider registration, runtime must verify issuer, audience, signature, nonce, state, expiry and subject; map to app_users; verify active tenant membership and role; then set transaction-local app.user_id and app.tenant_id. All authorization is server-side, deny-by-default. platform_admin does not bypass tenant RLS.

Browser sessions use an opaque random __Host-ho_session cookie, HttpOnly, Secure, SameSite=Lax and Path=/. Store only token hashes. Rotate and revoke sessions. Invitation tokens are one-time, expiry-bound and hashed at rest.

## Browser protections still pending

- Nonce-based Content Security Policy.
- CSRF token and Origin enforcement for cookie-authenticated writes.
- Explicit CORS allowlist.
- Distributed rate limiting for login, invitations, leads, AI and render endpoints.
- Redacted structured logging and security event monitoring.
- MFA enforcement based on configured provider claims.

## Asset and AI security

CAD/3D uploads are untrusted. Quarantine, size/type limits, malware scanning, isolated parsing, no embedded scripts/external references, provenance, SHA-256, rights evidence, units/coordinate validation and accuracy classification are required. AI returns typed proposals only and cannot alter approved catalogue, protected geometry, manufacturer rules or asset rights.

## Secrets and environments

Secrets exist only in Vercel sensitive environment variables. No secret values belong in Git, previews, logs or client bundles. Preview uses Sandbox; Production uses Production. OIDC and AI provider variables are registered but not configured.

## Release gates

No customer data workflows until OIDC, server session, trusted tenant transaction context, CSRF/CORS/CSP, rate limiting, retention and Sandbox UAT are complete.

## HO-BASE-02 demo route boundary

- `/kiosk` and `/workspace` are demonstrators, not authenticated production workflows.
- Session fixtures are synthetic and embedded in the presentation component.
- Form data, consent toggle and consultant notes remain in client memory only. They are not sent to server routes or persisted.
- The pages display a warning not to enter personal or confidential data.
- The routes must not be used to process real customer information before HO-SEC-02 implements OIDC, secure sessions, trusted tenant context, RBAC, CSRF and audit controls.
