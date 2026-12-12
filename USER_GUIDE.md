# User Guide

**Status:** planned user workflows based on the Sales & Product Studio PRD and Enterprise 3D Copilot brief. Production screens are not yet implemented.

## 1. Visitor: Sales & Product Studio

1. Choose PL, EN, DE or FR.
2. Start a text session, or select voice mode and explicitly grant microphone permission.
3. Answer questions about use case, number of users, acoustic needs, equipment, finish and expected timeline.
4. Review the live requirements profile.
5. Review the deterministic product match and its reasons.
6. If information is missing, a product does not match or custom equipment is requested, follow the clarification or consultant handoff path.
7. Review the product visualization, clearly marked DEMO until approved product data is connected.
8. Download the session summary in HTML or JSON.
9. Optionally submit contact details with explicit contact consent.

The kiosk's default inactivity timeout in the PRD is 180 seconds. A timeout ends and clears the active session and releases speech / 3D resources.

## 2. Visitor: Enterprise 3D Copilot

1. Select an available product model.
2. Select only approved material and accessory options.
3. Inspect the 3D preview using supported camera controls.
4. Generate a visualization request.
5. Review the render and its QA status.
6. A REVIEW result requires a human decision. A FAIL result cannot be released as approved.

The supplied prototype's procedural models and UI QA badges are demonstrative only.

## 3. Consultant

1. Open the Consultant area using an authenticated account.
2. Filter sessions by status.
3. Review the requirements, transcript and consent evidence permitted by role.
4. Take ownership of a handoff session.
5. Add an internal note.
6. Resolve questions with the customer and record the outcome through the approved workflow.

## 4. Data and privacy

- Voice capture requires explicit microphone permission.
- Raw audio is not stored by default according to the PRD.
- Contact details are optional and require separate consent.
- Do not enter confidential or sensitive information into an unapproved demo environment.

## 5. Availability

This guide describes target workflows. The current repository contains architecture documentation and a static preview, not a running customer application.

## 6. Hushfree M configurator journey (target)

Select Hushoffice → Hushfree → Hushfree M. Inspect exterior/interior in interactive 3D. Choose only options in the approved configuration schema. Describe an idea in PL/EN/DE/FR. Review the AI's structured proposal and assumptions. Run compatibility and protected-geometry validation. Inspect the candidate preview, request a render, review QA and obtain consultant/manufacturer approval where required. Export/share only the approved project package.

Official product page describes capacity 1-4 persons, external dimensions 2210 × 1390 × 2300 mm and removable furniture. Current options must be confirmed against current manufacturer data. pCon screenshots show a manual workflow, not a live integration. This is a target workflow, not an implemented application.

## 7. Staff access and customer privacy

The kiosk customer journey does not require account creation and must not collect personal data at session start. Microphone use requires explicit consent; raw audio is not stored by default. Contact details are collected only at the Summary & Handoff step with explicit contact consent.

Consultant and Administrator access in the supplied MVP prototype uses a demonstrational role selector. It is not production authentication and must not be used to protect live customer data. Production staff access will use the configured OIDC provider, tenant membership and server-side RBAC. Until provider credentials and the runtime callback are configured, staff login remains disabled.

## 8. Runtime dashboard

The initial Visual Studio home screen displays module maturity, environment label, database readiness and staff-authentication state. It is an engineering/control-plane landing page, not yet the customer kiosk or 3D configurator. A green database status confirms only read-only connectivity and the correct environment role; it does not mean customer workflows or authentication are live.
