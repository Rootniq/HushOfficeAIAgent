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

After provider registration, the implemented runtime verifies discovery issuer, token signature, audience, nonce, state, expiry and subject; maps the verified issuer/subject to app_users; verifies active tenant membership and role; then sets transaction-local app.user_id and app.tenant_id. All authorization is server-side, deny-by-default. platform_admin does not bypass tenant RLS.

Browser sessions use an opaque random __Host-ho_session cookie, HttpOnly, Secure, SameSite=Lax and Path=/. Store only token hashes. Rotate and revoke sessions. Invitation tokens are one-time, expiry-bound and hashed at rest.

## Browser protections and remaining controls

- HO-SEC-02 implements nonce-based Content Security Policy, same-origin/CSRF checks for cookie-authenticated writes and database-backed rate limiting for login/callback.
- No cross-origin credentialed CORS policy is enabled; same-origin is the default.
- Distributed rate limiting for invitations, leads, AI and render endpoints remains pending.
- Redacted structured logging, security event auditing and rate-limit retention cleanup remain pending.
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
- The routes must not be used to process real customer information until an OIDC provider is configured, Sandbox UAT and operational security review pass, and a separately approved persistent customer-workflow increment is delivered.


## HO-SEC-02 runtime controls

- OIDC Authorization Code + PKCE S256, strict discovery issuer match, HTTPS endpoints, RS256/ES256 allowlist, JWKS signature validation and iss/aud/azp/sub/exp/iat/nbf/nonce checks.
- Optional MFA policy requires a provider `amr` or `acr` claim indicating MFA when `AUTH_REQUIRE_MFA=true`.
- Session token is 256-bit opaque random data; only SHA-256 hash is stored. Cookie is `__Host-ho_session`, HttpOnly, Secure, SameSite=Lax and Path=/.
- Idle timeout is 30 minutes; absolute lifetime is 8 hours. Logout revokes the session. Tenant switch rotates session and CSRF tokens while preserving the original absolute expiry.
- Pre-auth identity/session lookups are limited to SECURITY DEFINER functions owned by the BYPASSRLS database owner. The functions have a fixed search_path, PUBLIC EXECUTE revoked and explicit runtime-role grants. Runtime roles cannot read `auth_rate_limits` directly.
- Cookie-authenticated writes require same-origin Origin/Referer and a double-submit CSRF token. No cross-origin credentialed CORS policy is enabled.
- Next.js Proxy generates a per-request CSP nonce, with `object-src 'none'`, `base-uri 'self'` and `frame-ancestors 'none'`.
- Login and callback attempts use HMAC-derived IP buckets and an atomic database-backed rate limiter.
- Login remains disabled until all OIDC variables and a strong session secret are provisioned. No auto-provisioning of identities or memberships is allowed; users must be pre-provisioned and active.
- The current workspace queue still contains synthetic demo records. The read-only tenant API is a security proof route, not a full production customer workflow.


## HO-PROD-01 catalogue and asset controls

- Product catalogue tables retain SELECT-only runtime grants.
- New Sandbox governance tables use FORCE RLS and no direct runtime table grants.
- SECURITY DEFINER functions have fixed search_path, row_security=off, PUBLIC EXECUTE revoked and explicit EXECUTE grants only to the Sandbox application role.
- Each write/list function verifies an active user with platform_admin membership.
- Web write routes additionally require CSRF and same-origin validation.
- Import payload is capped at 1 MiB and structurally validated before staging.
- Asset bytes are not stored in Git or public application storage. Asset approval requires availability_status=stored, a storage key, rights evidence and permitted-use declarations.
- Rights default to unknown. No source asset is approved by ingest or by a batch approval.
- OIDC is not configured; administrative write routes remain inaccessible until the provider and test identity are provisioned.
- Production schema and grants are unchanged.


## HO-AI-01 security controls

- The model receives untrusted user intent and a bounded product context. It has no tools and no direct database or renderer access.
- Strict JSON Schema and local validation reject unknown fields and unsupported operations.
- Rules Engine is deterministic and fails closed for missing evidence, unsupported predicates, unmapped options and unapproved revisions.
- Protected geometry and manufacturer dimensions cannot be changed by proposal operations.
- Live generation requires authenticated tenant context, allowed role, CSRF validation, bounded payload and per-user rate limiting.
- Proposal reads and writes use existing tenant-scoped transaction context and RLS. Human approval is recorded in approval_events and is permitted only for a persisted PASS proposal.
- Raw prompts are not stored; prompt hashes are stored. Provider request sets `store=false`. This does not guarantee zero retention; provider terms, data processing and retention must be reviewed before enabling live use.
- API keys belong only in Vercel Sensitive Environment Variables. No secrets are included in code or static Preview.
- The Sandbox simulation is deterministic, read-only and disabled in Production.

## HO-3D-01 presentation controls

- No API keys, database credentials or privileged tokens are shipped to the browser.
- The Studio uses the existing Sandbox-only deterministic simulation endpoint; it does not bypass authentication or invoke proposal approval.
- Local finish controls are visual presets only. Protected structural and manufacturer-defined geometry is immutable.
- No CAD, GLB or other source asset is uploaded or copied into the public repository.
- Browser speech recognition is started only by an explicit user action. Permissions-Policy allows microphone access only from the same origin; unsupported or denied microphone access leaves text input available.
- User audio/transcripts are not persisted by the Studio. The resulting text is submitted only if the user explicitly selects design validation.


## HO-RESTORE-01 voice data boundary

Speech recognition is invoked only by explicit user interaction and is provided by the browser. The feature does not request microphone access on page load, upload raw audio, store transcripts, or write configuration data. Text and recognized transcript content are sent only when the user explicitly submits a simulation request to the existing Sandbox endpoint. Do not enter confidential or personal information. Speech synthesis is optional and local to the browser. Human approval and protected geometry controls remain unchanged.


## HO-ASSET-REGISTRY-02 local PoC boundary

- The personal workspace contains only synthetic demo records. Kanban status and notes are stored in browser localStorage and are not submitted to API routes or Neon.
- No account/login is required by this PoC. Do not enter personal data, customer information, credentials or confidential project information.
- The standalone HTML uses no external scripts, fonts, images, API calls or embedded secrets. JSON import validates the expected record/status shape before replacing local state.
- The public asset manifest contains metadata, SHA-256 and client-confirmed project-use status only. Original GLB/CAD source binaries remain outside the public Git repository.
- Rights authorization is distinct from geometry validation. Do not claim manufacturer dimensional accuracy or certification until units, transforms, bounds and dimensions are checked against authoritative drawings.
