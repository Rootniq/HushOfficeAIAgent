# Architecture

## Product boundary

HushOffice AI Visual Studio is an independent product. It has no runtime, repository or database dependency on Nexora or YourSauna. The product contains two distinct experiences over governed shared domain services:

1. Sales & Product Studio, customer kiosk, qualification, requirements, recommendations and consultant handoff.
2. Enterprise 3D Copilot, product configuration, interior arrangement, scene preview and rendering.

## Layer model

1. Presentation: Next.js web runtime, kiosk and consultant interfaces.
2. Application: route handlers, session orchestration, tenant context and workflow services.
3. Intelligence & Rules: AI intent extraction, deterministic compatibility and policy evaluation.
4. Product Domain: products, revisions, variants, components, materials, accessories and dimensions.
5. Persistence: Neon PostgreSQL, tenant RLS, audit and asset metadata.
6. Visualization & Rendering: browser 3D scene, separate asynchronous rendering workers.
7. Integration: OIDC, AI, speech, storage, pCon/manual CAD exchange and render adapters.
8. Security & Governance: RBAC, consent, RLS, asset provenance, QA, human approval and audit.

## Runtime

- Next.js 16.4 App Router, React 19.3, Node.js 22.x.
- Deployable application root: apps/web.
- Vercel functions region: FRA1.
- Neon PostgreSQL 18.7, dedicated project with production and sandbox branches.
- Current routes: /, /api/health, /api/health/ready.
- Readiness is read-only and verifies the environment-specific database role. It does not set tenant context or access customer data.

## Persistence

Production remains at 38 tables after migrations 0001/0002. Sandbox receives migration 0003 in HO-SEC-02 and moves to 39 tables; the 20 existing FORCE-RLS tables remain unchanged. The schema covers identity, tenants, RBAC, products, revisions, assets/provenance, sessions, leads, consent, configurations, AI proposals, render jobs, QA, approvals, integrations and audit.

Runtime roles are branch-specific. Catalogue is SELECT-only, tenant operational tables are read/write, audit is append-only, and migration/integration/environment tables are denied. Default privileges for future tables/sequences are revoked.

## Tenant security

Tenant rows use transaction-local app.tenant_id. User self-scope uses app.user_id. Composite foreign keys prevent cross-tenant parent-child references. The trusted API must authenticate identity and verify active membership before setting either value. This transaction wrapper is not yet implemented; no tenant-facing routes may be enabled before HO-SEC runtime integration.

## Product truth and AI

The AI Design Agent returns schema-validated candidate operations and assumptions. It cannot change approved catalogue truth, manufacturer rules or protected geometry. Deterministic RulesEngine validates product revision, options, compatibility, clearances and mount interfaces. Unknown items or missing evidence produce REVIEW_REQUIRED or REJECTED.

Protected geometry includes enclosure, structure, glass, door, safety/technical systems and manufacturer-defined mounting interfaces. AI-generated images are concept-only.

## Assets and rendering

CAD and 3D files are untrusted input. Quarantine, isolated parsing, provenance, SHA-256, rights evidence, unit/coordinate validation and accuracy classification are required. High-resolution rendering runs in a separate worker; it is not part of Vercel request execution.

## Current implementation boundary

The dashboard, health endpoints, database schema, RLS, grants and security contracts exist. The HO-SEC-02 branch implements OIDC callback, secure staff sessions and trusted tenant transaction context; provider configuration and release validation remain pending. The kiosk is demo-only; product catalogue import, live 3D configurator, AI provider and rendering worker remain unimplemented.

## HO-BASE-02 presentation implementation

- `/kiosk`: customer requirements capture, summary review and local-only handoff demonstration.
- `/workspace`: consultant inbox, session filtering, synthetic session details and ephemeral notes.
- Both routes use a shared presentation component and isolated demo fixtures. They do not call APIs or access Neon.
- No role selector is treated as authorization. Both pages explicitly disclose the demo boundary.
- Production staff access remains blocked until OIDC, secure session lifecycle, trusted tenant context and RBAC runtime are delivered in HO-SEC-02.
- The standalone UI preview is served from `/ho-base-02-preview.html` and contains no external runtime dependencies.


## HO-SEC-02 authentication runtime

- OIDC Authorization Code + PKCE adapter is provider-agnostic and uses discovery metadata, HTTPS endpoints, JWKS and strict ID-token validation.
- Browser sessions use an opaque `__Host-ho_session` token; only its SHA-256 hash is persisted. State/nonce/PKCE verifier are held in a short-lived authenticated-encrypted state cookie.
- `auth_resolve_identity`, `auth_create_session`, `auth_rotate_session`, `auth_session_context`, `auth_touch_session`, `auth_revoke_session` and `auth_consume_rate_limit` are narrowly scoped SECURITY DEFINER functions owned by `hushoffice_owner`. Runtime roles receive EXECUTE only; direct access to the rate-limit table is revoked.
- Tenant selection is validated against active membership. Switching tenant rotates both session and CSRF tokens without extending the original absolute expiry.
- Tenant-scoped queries execute in one Neon HTTP transaction after transaction-local `app.user_id` and `app.tenant_id` are set. The read-only sessions route is the first runtime proof of this boundary.
- Next.js Proxy creates a per-request CSP nonce. Cookie-authenticated writes require same-origin Origin/Referer and double-submit CSRF validation. Login/callback attempts use database-backed rate limiting.
- OIDC configuration is absent in current Vercel environments. Login therefore remains disabled by default; no Production login is active.
