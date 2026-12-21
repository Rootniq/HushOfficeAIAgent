# Hushfree M Configurator Workflow

Status: HO-AI-01 implements intent capture, structured proposal, deterministic validation and human approval. The full 3D scene, renderer and publication workflow remain planned.
Primary user: customer/workplace designer with consultant review.

1. Select Hushoffice → Hushfree → Hushfree M.
2. Inspect exterior/interior in interactive 3D; rotate, zoom and use camera presets.
3. Choose only approved finishes, materials, glass, furniture and accessories.
4. Describe design intent in PL/EN/DE/FR.
5. AI returns typed proposal with component operations, target IDs, assumptions and unresolved questions.
6. Deterministic rules validate product revision, option compatibility, clearances, mount interfaces and protected geometry.
7. Apply only validated operations to candidate scene; label unverified concepts.
8. Render immutable scene using versioned approved assets.
9. QA PASS / REVIEW / FAIL; human review where required.
10. Save configuration, proposal, preview, render, QA evidence and approval history.

Example: “Prepare Hushfree M for two people, blue upholstery, a larger work surface and a monitor for video calls.”
The system must not assume a larger tabletop is approved or a monitor mount is compatible without current product rules and load/interface evidence.

UI regions: product selector; central 3D viewport; orbit/zoom/preset controls; finish/accessory panel; natural-language brief; structured proposal; compatibility results; render/approval status; project history.

State lifecycle: DRAFT → OPTIONS_SELECTED → INTENT_CAPTURED → PROPOSAL_READY → VALIDATING → VALIDATED / REVIEW_REQUIRED / REJECTED → PREVIEW_READY → RENDER_QUEUED → QA_PENDING → APPROVED / REVIEW / FAILED.

Submitted scene specs are immutable; edits create a new revision. Distinguish manufacturer-available, proposed, unverified and rejected options. Provide keyboard-operable controls and a non-3D summary.


## HO-PROD-01 implemented catalogue boundary

The `/catalogue` route now displays the Hushfree M source-backed draft, dimensions, published source facts, unverified finish families, internal protected-component groups, the compatibility review gate and quarantined asset intake summary.

The import API stages JSON as a pending review batch. A platform administrator can approve a batch into the internal draft catalogue, reject it or request changes. Approval does not activate the product or certify the manufacturer's option matrix.

Asset intake records metadata and SHA-256 only. A metadata validation decision is separate from rights approval. Rights approval requires stored binary bytes, a storage key, evidence and permitted-use declarations. The current chapter does not provision object storage or ingest source CAD binaries.

The standalone preview is `preview/ho-prod-01-preview.html` and is also served at `/ho-prod-01-preview.html`. It is an independent demonstrator and does not write to the database.


## HO-AI-01 current implementation boundary

Implemented in this increment:
- Natural-language intent capture in PL/EN/DE/FR.
- Strict schema-constrained proposal structure with requested options, component operations, assumptions, open questions and render-intent text.
- OpenAI Responses adapter, disabled until provider configuration exists.
- Deterministic Rules Engine with versioned evidence and PASS / REVIEW_REQUIRED / REJECTED.
- Product/revision approval checks, product-specific mapping requirements and protected-geometry rejection.
- Tenant-scoped persistence, reviewer queue and approval-event audit trail using existing tables.
- Sandbox-only deterministic read-only simulation and standalone Preview.

Not implemented in HO-AI-01: interactive 3D viewport, scene mutation, CAD ingestion, rendering worker, manufacturer-certified geometry, asset approval or publication. These remain HO-3D-01 / HO-RENDER-01 scope. Live provider and OIDC configuration are deferred activation tasks.


## HO-RESTORE-01 voice entry

The user may enter through `/voice`, speak or type a request, review the transcript, and explicitly submit it to the existing Sandbox simulation endpoint. A returned result may be continued in `/studio`; the existing AI Design Agent and human approval queue remain authoritative. Voice input is not a direct geometry command and does not write catalogue or configuration state.


## HO-ASSET-REGISTRY-02 asset and consultant workflow

The GLB S/M/L metadata is registered through `apps/web/public/asset-registry-manifest.json` and `ASSET_REGISTER.md`. Client project-use authorization is explicit, while geometry accuracy remains independently unverified. The manifest does not replace the existing catalogue import, asset-intake or platform_admin approval APIs.

The consultant `/workspace` view preserves the existing Inbox and session-detail experience and adds Kanban lanes. The board and notes persist only in localStorage with synthetic records. No customer information is written to the domain model. The standalone Preview mirrors this interaction and supports JSON import/export for local PoC work.
