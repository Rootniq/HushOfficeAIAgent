# Hushfree M Configurator Workflow

Status: target UX/system workflow, not implemented.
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
