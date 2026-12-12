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

Production staff login is disabled until OIDC provider registration and runtime session integration are complete. The prototype Consultant/Admin selector is demonstrational and does not authorize production operations.
