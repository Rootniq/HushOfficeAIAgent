# Authentication, Authorization & Tenant Security

**Chapter:** HO-SEC-02 · **Version:** 1.1 · **Status:** runtime implemented in feature branch; provider configuration and release validation pending.

## 1. Scope and source alignment

The MVP PRD defines CONSULTANT and ADMIN staff roles but explicitly places production SSO / Microsoft Entra ID outside MVP scope and uses a demo role selector in the prototype. That selector is demo-only. It must never authorize production staff operations.

The supplied AI brief recommends Microsoft 365 as an existing enterprise context. Therefore the identity boundary is provider-agnostic OIDC, with Microsoft Entra ID as a candidate provider, not a configured dependency.

## 2. Authentication protocol

- OIDC Authorization Code flow with PKCE S256.
- Exact issuer and audience allowlist; verify JWT signature using issuer JWKS.
- Explicit algorithm allowlist (RS256 / ES256); reject none, algorithm confusion and unsigned tokens.
- Validate iss, aud, exp, iat, sub, nonce, state and redirect URI.
- Enforce short clock skew and reject expired, not-yet-valid, wrong-issuer and wrong-audience tokens.
- Use server-side confidential client secret; never expose it to browser JavaScript.
- Require verified email where provider supports it. Domain allowlisting is an additional policy, not a replacement for identity verification.
- MFA requirement is controlled by organization policy and validated provider acr / amr claims.

## 3. Browser session

- Opaque cryptographically random session token, at least 256 bits.
- Cookie: __Host-ho_session, HttpOnly, Secure, SameSite=Lax, Path=/, no Domain attribute.
- Persist only SHA-256 token hash in auth_sessions.
- Rotate session after login, privilege elevation and tenant switch.
- Revoke on logout, expiry, user disablement or security incident.
- Staff session defaults: 30-minute idle timeout and 8-hour absolute lifetime, configurable after business policy review.
- Kiosk session: preserve PRD 180-second inactivity reset; it is not an authenticated staff session.
- Do not store access tokens, refresh tokens or session tokens in localStorage/sessionStorage.

## 4. Identity mapping and tenant context

1. Verify OIDC response and token.
2. Resolve (auth_provider, auth_subject) to one app_users row.
3. Confirm user status is active.
4. Resolve requested tenant from the user's active memberships.
5. Verify the membership is active and load its role assignments.
6. Apply server-side RBAC for the requested operation.
7. Open a database transaction; set transaction-local app.user_id and app.tenant_id.
8. Execute tenant-scoped SQL; commit/rollback; release connection.

The browser cannot choose an arbitrary trusted tenant context. The API must derive the user ID from verified identity and validate the selected tenant against active membership before setting either database context value. Never pass DB credentials to the client.

## 5. Roles and authorization

| Role | Scope | Initial permission boundary |
|---|---|---|
| platform_admin | system | Platform operations, tenant support with explicit tenant context |
| tenant_admin | tenant | Tenant membership, invitations, settings |
| consultant | tenant | Sessions, leads, handoff and consultant notes |
| sales_consultant | tenant | Lead qualification and customer follow-up |
| quality_reviewer | tenant | QA evidence and approval decisions |
| viewer | tenant | Read-only project/session access |

All permissions are checked server-side on every request. Default deny. UI hiding is not authorization. platform_admin does not bypass tenant RLS.

## 6. Invitations

- Invitation token is random, single-use and stored only as a SHA-256 hash.
- Expiry is mandatory; pending invitations are unique per tenant/email.
- Only an active tenant administrator/platform administrator can create or revoke invitations.
- The invitee must complete OIDC identity verification and match the invited email.
- Acceptance creates/activates tenant membership and assigns only the pre-authorized tenant role.
- Expired, revoked, reused or mismatched invitations are rejected.
- Email delivery provider is not configured in this chapter.

## 7. Browser/API protections

- CSRF protection for state-changing requests, including Origin/Referer validation and CSRF token where cookie auth is used.
- CORS same-origin by default; explicit allowlist only; never wildcard with credentials.
- Content Security Policy with nonce-based scripts, no object/embed, strict base-uri and frame-ancestors none.
- HSTS, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, restrictive Permissions-Policy and frame denial.
- Microphone permission is requested only in kiosk voice mode after explicit user consent. No raw audio persistence by default.
- Rate-limit login, callbacks, invitation create/accept, lead submit, AI and render endpoints. Use distributed storage before multi-instance production.
- Redact secrets, tokens, PII and transcript payloads from logs.

## 8. Database controls implemented

Migration 0002_auth_sessions_invitations adds auth_sessions and tenant_invitations. Raw session and invitation tokens are not stored. Auth sessions use user-self RLS; invitations use tenant-admin/platform-admin RLS. Composite FK ties inviter membership to the same tenant. Runtime grants are SELECT/INSERT/UPDATE only; no runtime DELETE. Applied to Sandbox and Production. Both branches have 38 tables and 20 FORCE-RLS tables.

## 9. Environment configuration

OIDC issuer, client ID/secret, callback URI, scopes and session secret are reserved in ENVIRONMENT_REGISTRY.md but intentionally not configured. Login remains disabled until all required values are present. Do not enable login until a provider tenant and credentials are available and callback URLs are fixed.

## 10. Release gates

- [x] Database session/invitation schema and RLS
- [x] Tenant-admin invitation policy tested in Sandbox
- [x] Provider-agnostic OIDC contract
- [ ] OIDC provider registered and credentials stored
- [x] Runtime callback and secure cookie/session lifecycle implemented in HO-SEC-02 branch
- [x] Authenticated tenant context integrated with DB transactions in HO-SEC-02 branch
- [x] CSRF, same-origin checks, CSP nonce and database-backed rate limiting implemented in HO-SEC-02 branch
- [ ] E2E tests for invalid tokens, role boundaries, tenant isolation, expiry and revocation
- [ ] Sandbox UAT and security review

## 11. HO-BASE-01 runtime state

The runtime dashboard reports authentication as DISABLED until OIDC issuer, client ID, client secret and redirect URI are present. No login, callback or logout handler is exposed in this chapter. The demo role selector is not present in the production runtime. The secure callback, cookie/session lifecycle and transaction-local tenant context remain implementation gates.


## 12. HO-SEC-02 runtime implementation

The feature branch implements the provider-agnostic OIDC Authorization Code + PKCE flow. Discovery metadata must match the configured issuer; authorization and token endpoints must use HTTPS. The ID token is verified against issuer JWKS with RS256 or ES256 and strict issuer, audience, authorized-party, subject, expiry, issued-at, nonce and optional MFA checks; email is not used as an identity key. `AUTH_REQUIRE_MFA=true` requires an MFA indication in `amr` or `acr`.

The login state cookie is authenticated-encrypted and expires after ten minutes. The browser receives only an opaque 256-bit session token. The database stores its SHA-256 hash. Session policy is 30-minute idle timeout and 8-hour absolute lifetime. Logout revokes the hash. Tenant switching verifies membership, rotates the session and CSRF token, and does not extend the absolute expiry.

Migration 0003 was applied to Sandbox on 2026-12-13 and adds SECURITY DEFINER functions for pre-auth identity/session resolution and rate limiting. These functions are owned by `hushoffice_owner`, use a fixed search_path, revoke PUBLIC execution and grant EXECUTE only to the branch-local runtime role that exists in that Neon branch. `auth_rate_limits` is inaccessible directly to runtime roles. Application data queries set transaction-local `app.user_id` and `app.tenant_id` only after membership verification.

No OIDC provider is configured in the current environments. Sandbox schema migration 0003 is applied; Production remains on migration 0001/0002. Login returns 503 until all required environment values are present. There is no automatic account or tenant provisioning. `app_users` identity mapping uses `auth_provider = 'oidc:' + normalized issuer` and the provider `sub`; user and active tenant membership must be provisioned by an administrator before login can succeed.

`OIDC_CLIENT_AUTH_METHOD` supports `client_secret_basic` and `client_secret_post`. The selected method must match the identity provider's supported client authentication method.
