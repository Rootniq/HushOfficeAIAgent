# Architecture Decision Records

## Current decisions

### ADR-HO-GOV-001: Project governance
Accepted. One chapter, one branch, one PR, one final Preview and one validation cycle. Sandbox first; Production after evidence and approval.

### ADR-HO-ARCH-01: Independent product architecture
Accepted. HushOffice remains independent from Nexora and YourSauna. Modular monolith for domain/application services; rendering worker separate. Sales & Product Studio and Enterprise 3D Copilot remain distinct experiences over shared domain models.

### ADR-HO-ARCH-01-R1: Hushfree M first reference product
Accepted. Hushfree M is first product baseline. Manufacturer facts, options, geometry and rights must be versioned and verified.

### ADR-HO-ARCH-01-R1: pCon integration boundary
Accepted. pCon.box is a manual reference/import-export boundary only. No public API or automation rights are assumed.

### ADR-HO-DB-01: Domain persistence and tenant isolation
Accepted and applied. PostgreSQL domain schema with 38 tables, 20 FORCE-RLS tables, composite tenant foreign keys and environment-specific least-privilege grants.

### ADR-HO-SEC-01: Provider-agnostic OIDC and server-managed sessions
Accepted. OIDC Authorization Code + PKCE, opaque hashed sessions, role-gated invitations and server-side tenant context. Microsoft Entra ID is a candidate, not configured.

### ADR-HO-BASE-01: Web runtime
Accepted and deployed. Next.js 16.4, React 19.3, Node 22.x, Vercel apps/web root and FRA1 functions. Health/readiness endpoints only; no customer or staff data APIs.

## Superseded baseline statements

Earlier HO-ENV-01 drafts described an empty database schema and static-only Vercel root. Those statements are historical and superseded by HO-DB-01 and HO-BASE-01. Current canonical state is in ENVIRONMENT_REGISTRY.md, DATABASE.md and DEPLOYMENT.md.

## ADR-HO-REPO-01-01: Keep repository private

Status: Superseded on 2026-12-13 by the repository owner. The owner explicitly changed the repository to Public to simplify collaboration. Treat all Git history as public disclosure and keep original manufacturer assets, customer data and secrets outside the repository.

## ADR-HO-REPO-01-02: Compensating release controls

Status: Accepted. Until branch protection is available, enforce chapter naming, PR metadata, CODEOWNERS, CI, live Preview E2E, manual review and squash-only merge process. These are compensating controls, not equivalent to branch protection.

### ADR-HO-BASE-02: Demo-first workspace and kiosk shell
Accepted for HO-BASE-02. Deliver the customer and consultant presentation workflows using synthetic fixtures and ephemeral browser state. Do not enable real customer data, staff authorization, persistence or outbound handoff until OIDC, trusted tenant context, RBAC and retention controls are implemented and separately validated.


## ADR-HO-REPO-01-03: Public repository and asset boundary

Status: Accepted, 2026-12-13. `Rootniq/HushOfficeAIAgent` is Public by explicit owner decision. The repository may contain source code, documentation and approved non-sensitive manifests. Original CAD/3D assets, customer records, credentials and restricted manufacturer materials remain in controlled storage. The rulesets API currently returns an empty list; configure branch governance manually.

## ADR-SEC-02: Provider-agnostic OIDC runtime and trusted tenant context

Status: Accepted for HO-SEC-02 implementation. Use Authorization Code + PKCE S256, strict token validation, opaque session tokens stored as hashes, narrow SECURITY DEFINER functions for pre-auth lookup, active tenant membership verification and transaction-local RLS context. Keep provider configuration absent until credentials are provisioned; no automatic identity/tenant provisioning.


## ADR-0005: HO-PROD-01 catalogue governance and asset quarantine (2026-12-13)

**Status:** Accepted for HO-PROD-01.

- Reuse the existing global product domain tables; do not create a parallel catalogue schema.
- Seed Hushfree M as a draft product with a pending source revision. Do not activate or certify it.
- Treat source-listed finish codes as unverified until the manufacturer option matrix is confirmed.
- Treat published product features separately from orderable accessories; do not infer accessory SKUs or compatibility.
- Protect enclosure, door, glazing, acoustic, technical and mounting interfaces. Internal component codes are not manufacturer part numbers.
- Add Sandbox-only catalogue import governance and asset intake. Direct runtime table access is denied; narrow SECURITY DEFINER functions require platform_admin.
- Keep asset bytes out of the public Git repository. Metadata-only intake remains quarantined; approval requires private storage and rights evidence.
- Do not change Production, activate OIDC or modify the existing renderer in this chapter.


## ADR-HO-TEST-02: Environment-aware catalogue truth (2026-12-13)

**Status:** Accepted.

- Database readiness and catalogue population are independent states.
- Sandbox retains the Hushfree M draft seed; Production remains empty until a separately approved publication/migration decision.
- The API returns a successful empty collection when the Production catalogue is connected and has no product rows.
- UI must never substitute hardcoded product identity, dimensions, revision or source facts when the database has no product record.
- AI may proceed with schema-constrained contracts and deterministic fail-closed behavior, but manufacturer-certified output remains gated on verified product data, compatibility and asset rights.


## ADR-HO-AI-01: Schema-constrained proposal and deterministic approval boundary

Status: Accepted for implementation.

Decision: Use a provider adapter for OpenAI Responses API strict JSON Schema output, but keep the model outside the trusted decision boundary. Validate all outputs locally and evaluate them through a deterministic Rules Engine against the current product revision, active compatibility rules and product-scoped option evidence. Persist proposals and decisions through existing tenant-scoped tables and RLS. Only a persisted PASS proposal may be approved by an authorized human.

Consequences: Provider and OIDC secrets can be configured later without changing the contract. Missing or unsupported evidence returns REVIEW_REQUIRED; protected geometry/dimension changes are rejected. No migration, renderer integration, manufacturer certification or direct AI write access is introduced.

## ADR-HO-3D-01: Client-side Studio and illustrative geometry

**Status:** Accepted for HO-3D-01 implementation.

- Preserve the existing Next.js application and domain services. Add a dedicated /studio presentation route rather than replacing existing module routes.
- Use React Three Fiber 9 with React 19.3 and stable Three.js/Drei packages. Load WebGL only on the client.
- Use GSAP for scoped entrance timelines and Motion for React for declarative UI state transitions.
- Keep the first scene procedural and explicitly illustrative until manufacturer CAD, revision evidence and rights are verified.
- Allow only local visual presentation operations. Protected geometry and dimension mutations fail closed.
- Reuse the existing Sandbox deterministic simulation and existing AI Design Agent approval queue. No duplicate AI or approval engine.
- No schema migration, persistent configuration, production data mutation or renderer worker in this chapter.


## ADR-HO-ASSET-REGISTRY-02: Client-authorized asset metadata and local PoC

**Status:** Accepted.

- Record user-confirmed project-use authorization as RIGHTS_CONFIRMED_BY_CLIENT. This is a provenance statement, not an external legal opinion or a blanket redistribution/sublicensing license.
- Keep the S/M/L original GLB and CAD binaries outside the public Git repository; commit only non-sensitive metadata, hashes and structural inspection results.
- Treat structural GLB validity independently from unit, axis, origin, scale, dimensional accuracy and manufacturer certification.
- Extend the existing `/workspace` consultant workflow with Kanban while preserving Inbox and details. Persist PoC state locally only; no login, API persistence, Neon change or customer data.
- Use standalone HTML with localStorage and JSON import/export for `file://` use. Do not embed API keys or depend on cross-origin API access.
- No database migration, Production write, renderer rebuild or new workflow service.


## ADR: HO-BRAND-01 official brand palette
**Decision:** Use the official HushOffice 2026 RGB logo colors as the UI foundation: Dark Blue `#0F3C64` and Dark Red `#643137`, with white/black and neutral surfaces. Blue is primary; red is secondary. **Rationale:** Directly sourced from the supplied RGB SVG identity assets. **Constraints:** Preserve product material colors and status semantics; do not recolor the 3D model's real finish swatches.
