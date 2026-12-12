# Authentication, Authorization & Tenant Security

**Chapter:** HO-SEC-01 · **Version:** 1.0 · **Status:** security contract approved, runtime integration pending.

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

OIDC issuer, client ID/secret, callback URI, scopes and session secret are registered in ENVIRONMENT_REGISTRY.md but intentionally not configured. Do not enable login until a provider tenant and credentials are available and callback URLs are fixed.

## 10. Release gates

- [x] Database session/invitation schema and RLS
- [x] Tenant-admin invitation policy tested in Sandbox
- [x] Provider-agnostic OIDC contract
- [ ] OIDC provider registered and credentials stored
- [ ] Runtime callback and secure cookie/session lifecycle implemented
- [ ] Authenticated tenant context integrated with DB transactions
- [ ] CSRF/CORS/security headers/rate limiting enforced
- [ ] E2E tests for invalid tokens, role boundaries, tenant isolation, expiry and revocation
- [ ] Sandbox UAT and security review

## 11. HO-BASE-01 runtime state

The runtime dashboard reports authentication as DISABLED until OIDC issuer, client ID, client secret and redirect URI are present. No login, callback or logout handler is exposed in this chapter. The demo role selector is not present in the production runtime. The secure callback, cookie/session lifecycle and transaction-local tenant context remain implementation gates.
