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

Neon Sandbox has migration 0003 and 39 tables; Neon Production remains at migrations 0001/0002 and 38 tables pending separate release approval. Both environments retain 20 FORCE-RLS tables.

Runtime roles are branch-specific. Catalogue is SELECT-only, tenant operational tables are read/write, audit is append-only, and migration/integration/environment tables are denied. Default privileges for future tables/sequences are revoked.

## Tenant security

HO-SEC-02 implements the trusted transaction wrapper. It authenticates the OIDC identity, verifies active membership and role, then sets transaction-local context. Provider credentials and Sandbox UAT remain release gates; the current tenant sessions endpoint is read-only.

## Product truth and AI

The AI Design Agent returns schema-validated candidate operations and assumptions. It cannot change approved catalogue truth, manufacturer rules or protected geometry. Deterministic RulesEngine validates product revision, options, compatibility, clearances and mount interfaces. Unknown items or missing evidence produce REVIEW_REQUIRED or REJECTED.

Protected geometry includes enclosure, structure, glass, door, safety/technical systems and manufacturer-defined mounting interfaces. AI-generated images are concept-only.

## Assets and rendering

CAD and 3D files are untrusted input. Quarantine, isolated parsing, provenance, SHA-256, rights evidence, unit/coordinate validation and accuracy classification are required. High-resolution rendering runs in a separate worker; it is not part of Vercel request execution.

## Current implementation boundary

The dashboard, health endpoints, database schema, RLS, grants and security controls exist. HO-SEC-02 is merged to main and deployed. Provider configuration, Sandbox UAT and operational security review remain pending. The kiosk is demo-only; product catalogue import, live 3D configurator, AI provider and rendering worker remain unimplemented.

## HO-BASE-02 presentation implementation

- `/kiosk`: customer requirements capture, summary review and local-only handoff demonstration.
- `/workspace`: consultant inbox, session filtering, synthetic session details and ephemeral notes.
- Both routes use a shared presentation component and isolated demo fixtures. They do not call APIs or access Neon.
- No role selector is treated as authorization. Both pages explicitly disclose the demo boundary.
- Production staff login remains disabled until the OIDC provider is configured and Sandbox UAT plus operational security review are complete. The runtime implementation is already merged.
- The standalone UI preview is served from `/ho-base-02-preview.html` and contains no external runtime dependencies.


## HO-SEC-02 authentication runtime

- OIDC Authorization Code + PKCE adapter is provider-agnostic and uses discovery metadata, HTTPS endpoints, JWKS and strict ID-token validation.
- Browser sessions use an opaque `__Host-ho_session` token; only its SHA-256 hash is persisted. State/nonce/PKCE verifier are held in a short-lived authenticated-encrypted state cookie.
- `auth_resolve_identity`, `auth_create_session`, `auth_rotate_session`, `auth_session_context`, `auth_touch_session`, `auth_revoke_session` and `auth_consume_rate_limit` are narrowly scoped SECURITY DEFINER functions owned by `hushoffice_owner`. Runtime roles receive EXECUTE only; direct access to the rate-limit table is revoked.
- Tenant selection is validated against active membership. Switching tenant rotates both session and CSRF tokens without extending the original absolute expiry.
- Tenant-scoped queries execute in one Neon HTTP transaction after transaction-local `app.user_id` and `app.tenant_id` are set. The read-only sessions route is the first runtime proof of this boundary.
- Next.js Proxy creates a per-request CSP nonce. Cookie-authenticated writes require same-origin Origin/Referer and double-submit CSRF validation. Login/callback attempts use database-backed rate limiting.
- OIDC configuration is absent in current Vercel environments. Login therefore remains disabled by default; no Production login is active.


## HO-PROD-01: Product Intelligence and catalogue governance

The catalogue uses the existing product domain tables: products, product_revisions, product_variants, product_components, product_dimensions, materials, finishes, accessories and compatibility_rules. No duplicate product schema was introduced.

Sandbox migration 0004 adds three governance tables: catalogue_import_batches, catalogue_import_events and asset_intake_records. All three use ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY without direct runtime table grants. The Sandbox application role receives EXECUTE only on narrowly scoped SECURITY DEFINER functions. Those functions verify an active platform_admin membership before staging, reviewing or listing imports and assets.

Hushfree M is seeded as a draft product with a pending source revision. Source-listed finishes remain unverified. The compatibility policy returns REVIEW_REQUIRED until an authoritative manufacturer option matrix is available. Internal component identifiers are not represented as manufacturer part numbers.

Asset intake stores metadata and SHA-256 only. No binary is copied to the public repository or application storage. Rights default to unknown. Asset approval requires stored bytes, documented rights evidence and permitted uses. The original DWG is recorded as metadata-only because its bytes were not present in the current attachment runtime.

The existing renderer is unchanged. The product page uses a schematic CSS illustration and explicitly labels it as not-CAD.


## HO-AI-01: Intent, proposal, validation and approval

The AI Design Agent is an application-layer capability and remains independent from Nexora and YourSauna. The request flow is: authenticated tenant context -> CSRF and role validation -> rate limit -> current product/revision snapshot -> OpenAI Responses API strict JSON Schema output -> local schema validation -> deterministic Rules Engine -> tenant-scoped persistence -> human review queue -> approval event.

The provider receives only a bounded product context: manufacturer/model identifiers, revision state, dimensions, variants, components, materials, finishes, accessories and active compatibility rules. The raw prompt is not persisted; only a SHA-256 prompt hash and the structured proposal are stored. The provider request sets `store=false`, which is not a substitute for provider retention and data-processing review.

Rules Engine outcomes are PASS, REVIEW_REQUIRED and REJECTED. It requires an active product and approved revision for PASS; evaluates active, versioned predicates; requires product-revision mapping for material/finish options; requires an approved product-scoped accessory; and rejects operations against protected geometry or manufacturer dimensions. Unsupported predicates fail closed to REVIEW_REQUIRED.

Human decisions are stored in the existing approval_events table. Approval is accepted only when the persisted proposal and its validation both have status PASS. Tenant context is set through the existing transaction-scoped auth-store helpers and existing RLS policies. No database migration or renderer integration is introduced.

The deterministic Sandbox simulation is read-only and disabled outside Sandbox. The 3D scene, renderer, CAD ingestion and geometry writes remain separate roadmap capabilities.

## HO-3D-01: Studio presentation and scene boundary

The /studio route is a client-side presentation workspace layered over the existing application. It composes a scoped GSAP entrance timeline, Motion for React transitions, and a dynamically imported React Three Fiber scene. Three.js scene code is loaded only on the client to avoid server-side WebGL execution. Drei provides OrbitControls and ContactShadows.

The scene is procedural, local and illustrative. It is not sourced from the manufacturer CAD registry and cannot write geometry. The UI uses an allowlist of local visual operations; structural, door, glazing, acoustic, technical, ventilation, mounting and dimension changes fail closed. No renderer worker, asset upload, product persistence or new database schema is introduced.

The AI review action calls the existing Sandbox-only /api/v1/design/proposals/simulate endpoint. The response is displayed as evidence only. Human decisions continue through the existing authenticated /design-agent queue. Studio does not approve proposals.


## HO-RESTORE-01: Voice Architect presentation and interaction boundary

The `/voice` route restores the reference HushOffice five-bar voice identity: white splash surface, five vertical bars with the original 44/152/114/74/26 px idle proportions, typographic wordmark, status, transcript, voice controls and direct Studio navigation. `VoiceArchitect` uses browser SpeechRecognition only after an explicit user action and speechSynthesis for spoken feedback. Text input remains available when speech APIs are unsupported or permission is denied. Requests are sent only to the existing Sandbox design-proposal simulation endpoint. The route does not upload microphone audio, create persistent proposals, mutate geometry or bypass human approval. The existing React Three Fiber renderer and `/studio` workspace remain unchanged.


## HO-VOICE-02: unified voice presentation

The existing Voice Architect remains the route and interaction owner. Its five-bar visualizer uses five HTML elements with CSS transforms. The local audio adapter uses `getUserMedia`, `AudioContext` and `AnalyserNode`; it updates DOM transforms directly and throttles metric state updates. Speech recognition remains a separate browser capability, avoiding a second implicit audio transport. Synthetic demo mode requires no microphone. The UI remains presentation-only and calls only the existing Sandbox simulation endpoint for text proposals. There is no SVG renderer, LiveKit transport, audio upload, persistence, database change or geometry mutation.


## HO-ASSET-REGISTRY-02: asset provenance and personal workspace

The increment extends the existing Product Intelligence asset manifest and the existing `WorkspaceKiosk` consultant surface. It does not create a second product catalogue, CRM, approval service or renderer. A static, non-secret JSON manifest exposes asset metadata only; source binaries stay outside the public Git repository. The client confirmed authorization for project use, recorded as `RIGHTS_CONFIRMED_BY_CLIENT`; this is not a third-party legal opinion or distribution license.

The consultant view keeps its Inbox/session-detail flow and adds status lanes for Handoff, Review, Active and Done. Demo status and note state persist in browser localStorage under a versioned key. This is a personal PoC only: no API, Neon write, authentication, customer record or tenant workflow is activated. The standalone HTML uses the same local-only behavior and offers JSON import/export for transfer between browsers/devices.

GLB S/M/L manifest entries record SHA-256, byte length and structural inspection. glTF container validity does not prove real-world units, origin, axis convention, exact dimensions, renderer parity or manufacturer certification. Those fields remain explicitly unverified.


## Brand theme layer
HO-BRAND-01 centralizes HushOffice 2026 UI tokens in the global stylesheet and aligns CSS modules and maintained standalone previews. The brand palette is Dark Blue `#0F3C64`, Dark Red `#643137`, White and Black. Product material/finish colors used by the 3D scene are intentionally preserved as domain data. No renderer, API, database or authentication changes are included.
