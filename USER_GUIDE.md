# User Guide

## Current application

The current web runtime is an engineering dashboard. It shows:
- environment label (Sandbox or Production),
- product module maturity,
- database readiness,
- staff authentication state.

A green database status confirms only read-only connectivity and the correct environment runtime role. It does not mean the customer kiosk, product configurator, AI or rendering functions are live.

## Customer journey (target)

1. Select manufacturer, family and product.
2. Inspect product exterior/interior.
3. Choose options exposed by the approved configuration schema.
4. Describe design intent in PL/EN/DE/FR.
5. Review the AI's structured proposal and assumptions.
6. Run deterministic compatibility and protected-geometry validation.
7. Inspect candidate 3D preview and request render.
8. Review QA and obtain consultant/manufacturer approval.
9. Share/export only approved project evidence.

## Hushfree M

Hushfree M is the first reference product. Product facts and published finish families are documented in PRODUCT_PROFILE_HUSHFREE_M.md. Current options require confirmation against current manufacturer technical documentation.

## Customer privacy

Kiosk entry does not require account creation and must not collect personal data at session start. Microphone use requires explicit consent; raw audio is not stored by default. Contact details are collected only at Summary & Handoff with explicit contact consent.

## Staff access

Production staff login is disabled because no OIDC provider credentials are configured and Sandbox UAT/security review remain open. The runtime session integration is implemented and deployed. The prototype Consultant/Admin selector is demonstrational and does not authorize production operations.

## HO-BASE-02 demonstrators

### Customer kiosk

Open `/kiosk`. Select a demo solution type, user count, use case, acoustic expectation, equipment and timeline. Add optional non-sensitive notes, review the summary and select the demo consent checkbox to create a local handoff preview. The preview is not sent or stored.

### Consultant workspace

Open `/workspace`. Filter the synthetic session queue by All, Handoff or Review. Select a session to inspect its sample requirements and add a local note. Notes are held only in browser memory and disappear after refresh.

Both routes are demonstrations. Do not enter real personal data. Staff authentication and real customer workflows are not enabled.


## HO-SEC-02 staff access

When an OIDC provider is configured, open `/workspace` and choose **Zaloguj przez dostawcę organizacji**. After successful identity verification, the application checks that the user is active and has an active tenant membership. If more than one tenant is available, choose the intended organization. Tenant switching rotates the browser session. Use **Wyloguj** to revoke the session. If the provider is not configured, staff login remains disabled and the workspace displays the synthetic demo. Do not enter real customer data into the demo queue.


## Product Intelligence

Open `/catalogue` to view the manufacturer catalogue. The Hushfree M record is a source-backed draft. Dimensions are displayed in millimetres. Materials and finish codes are listed as unverified until the manufacturer confirms the complete option matrix. The compatibility policy therefore returns REVIEW_REQUIRED.

The component view distinguishes internal canonical groups from manufacturer part identifiers. Protected geometry includes the enclosure, door construction, glazing layout, acoustic and technical systems, and mounting interfaces. The catalogue does not authorize edits to protected geometry.

The asset intake view records file metadata and SHA-256. Quarantined metadata is not the same as an uploaded or approved asset. The original DWG is metadata-only in this release. The standalone preview is available at `/ho-prod-01-preview.html`.


## AI Design Agent (HO-AI-01)

Open `/design-agent`. Describe the desired configuration in Polish, English, German or French. The application returns a structured proposal with requested options, assumptions, open questions and validation evidence.

In Sandbox, the deterministic simulation can be used without calling an AI provider and without saving data. It is an illustrative test path, not an AI result.

Live AI generation becomes available after OpenAI provider variables and OIDC tenant access are configured. A proposal is not an approved configuration. PASS, REVIEW_REQUIRED and REJECTED are distinct outcomes. Unverified options remain in review. Only an authenticated reviewer can record a decision, and approval is disabled unless Rules Engine returned PASS.

The 3D renderer is not connected in this chapter. The Agent does not create certified geometry or modify manufacturer dimensions.

## 3D Studio (HO-3D-01)

Open /studio to inspect the illustrative Hushfree M concept scene. Drag to orbit and scroll to zoom. Use Exterior and Interior view modes, then choose a local visual finish in the Materials inspector. Lighting and Info tabs explain the presentation state and asset provenance.

The scene is not manufacturer CAD. Finish presets are not orderable catalogue options. Structural geometry and dimensions cannot be changed. Use the Design Intelligence prompt to request a deterministic Sandbox review; the result is evidence for review, not an approved configuration. Continue to /design-agent for the established AI proposal and human approval workflow.

Microphone dictation is optional and requires a click plus browser permission. Text entry remains available at all times. Studio changes are not saved.


## Voice Architect (`/voice`)

Use the microphone button to dictate a product or workspace request. Browser permission may be requested. If speech recognition is unavailable or denied, enter the request in the text field. Choose the language, then validate the request. The result is a Sandbox simulation, not an order, saved configuration or approval. Use **Otwórz wynik w 3D** to continue in the existing Studio. The browser may speak the simulation summary when speech synthesis is available. The standalone preview is `/ho-restore-01-preview.html` and does not submit API requests.


## Voice Architect, reactive visualizer

Open `/voice`. Use **Rozpocznij dyktowanie** for browser speech recognition or type a request into the text field. Use **Analiza mikrofonu** to visualize live microphone input locally, or **Demo sygnału** to test the five-bar animation without granting microphone access. Stop microphone analysis when finished. The signal metrics show overall, low and high frequency levels. **Waliduj polecenie** submits text only to the Sandbox simulation. No audio is uploaded and the screen is not a live AI agent conversation. The standalone Preview is `/ho-voice-02-preview.html`.


## HO-ASSET-REGISTRY-02 personal workspace

Open `/workspace` and select **Kanban** to see Handoff, Weryfikacja, W toku and Zakończone. Use each card's move buttons to change its lane. Select **Szczegóły** to open the existing Inbox/session detail workflow, update status with the selector and add a local consultant note. The page saves synthetic status and notes in localStorage in the current browser profile. It does not create an account, send data to the server or save to Neon.

Open `/ho-asset-registry-02-preview.html` for the standalone demo. The file works offline and can be opened directly from disk. Changes are local to the browser. Use **Eksportuj JSON** to move state to another browser and **Importuj JSON** to restore it. The asset registry lists HushFree S/M/L file metadata and SHA-256 values; it does not embed the original GLB/CAD binaries. Rights are client-confirmed for project use. Technical dimensions and scale are not yet verified.


## Brand color conventions
The interface uses HushOffice Dark Blue (`#0F3C64`) for primary navigation and actions, Dark Red (`#643137`) for secondary emphasis, and neutral white/grey surfaces. Product finish swatches in the 3D configurator represent actual finish options and are not changed by the interface theme.
