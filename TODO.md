# Backlog

## HO-SEC-02 operational release gates

- [ ] Provision a non-production OIDC test provider and credentials.
- [ ] Complete Sandbox UAT using a pre-provisioned synthetic identity and tenant membership.
- [ ] Record operational security review, including provider claims/MFA behavior, session expiry/revocation, tenant switching and rate-limit retention.
- [ ] Approve and plan Production migration 0003 only after schema review and explicit release authorization.
- [ ] Configure Production OIDC credentials and activate login only after a separate release decision.
- [ ] Add scheduled retention cleanup for expired auth_rate_limits rows.
- [ ] Complete security event audit, retention/redaction and incident response runbooks.

## HO-PROD-01: Manufacturer Catalogue & Hushfree M Configuration Matrix

- [x] Inventory all currently mounted image and screenshot attachments; record exact byte sizes, detected MIME types and SHA-256 in Sandbox intake metadata.
- [ ] Obtain and mount the original HUSH FREE M.dwg bytes; the current record is metadata-only.
- [ ] Verify product revision, official dimensions, construction drawings and component hierarchy.
- [x] Record client-confirmed authorization for project use of supplied HushOffice assets. Redistribution/sublicensing rights are not inferred.
- [ ] Validate CAD/GLB units, origin, scale, coordinate system, geometry integrity and dimensional accuracy in isolated tooling.
- [ ] Obtain authoritative component IDs, finish/color codes and variant definitions.
- [ ] Obtain formal accessory/equipment compatibility, clearance and construction rules.
- [ ] Define deterministic configuration validation outcomes and traceable rule versions.
- [x] Register supplied reference-image and pCon screenshot metadata with SHA-256, accuracy class and quarantine state; record client-confirmed project-use rights.
- [ ] Register geometry/material binaries after private storage and technical validation; attach the client-confirmed project-use rights evidence.
- [x] Implement Sandbox-only controlled JSON import, batch review and asset metadata review behind platform_admin functions and CSRF.
- [ ] Complete authenticated Sandbox UAT after OIDC test provider provisioning.
- [ ] Add catalogue/configuration unit and integration tests.
- [x] Add standalone HTML Preview for catalogue, configuration matrix and approval workflow.
- [x] Update affected technical and user documentation for the HO-PROD-01 implementation state.

## Platform and operational backlog

- [ ] Configure server-enforced GitHub main branch protection/rulesets when available; current branch metadata reports protected=false.
- [ ] Verify repository merge-method restrictions and delete-branch-on-merge settings.
- [ ] Generate and commit a reproducible npm package lockfile in a network-enabled build environment.
- [ ] Add automated backup/restore and point-in-time recovery runbook.
- [ ] Complete retention and redaction policies for conversation messages and PII.
- [ ] Add security event audit and incident response runbook.
- [ ] Evaluate pooled Neon connections and serverless connection limits before higher-concurrency traffic.
- [ ] Evaluate Vercel plan/observability retention requirements before production customer operations.

## Later chapters

1. HO-3D-01: protected geometry scene assembly, visualization and QA.
2. HO-RENDER-01: isolated rendering worker, queue, artifacts and approval pipeline.
3. HO-OPS-01: OIDC activation, authenticated Sandbox UAT, backup/restore and operational controls.

HO-AI-01 implementation is tracked in PR #16. Manufacturer-certified recommendations, geometry assembly, asset approval and publication remain gated on authoritative product data, compatibility rules and rights evidence.

## HO-PROD-01 remaining release gates

- [ ] Provision a non-production OIDC provider and platform_admin test identity.
- [ ] Complete authenticated Sandbox UAT for import staging, batch approval/rejection and asset review.
- [ ] Provision private object storage and a server-side upload/scan adapter before accepting asset binaries.
- [ ] Reconcile the client-confirmed rights statement into each legacy Sandbox intake record before server-side approval; private storage and permitted-use metadata are still required.
- [ ] Obtain manufacturer-approved Hushfree M option matrix and accessory compatibility rules.
- [ ] Obtain and validate original DWG/GLB/FBX bytes, units, coordinate system and dimensions in isolated tooling.
- [ ] Keep Production at migrations 0001/0002 until separate release approval.


## HO-TEST-02

- [x] Correct Production E2E so an empty but connected Production catalogue is an expected state.
- [x] Keep the Sandbox Hushfree M draft assertion environment-specific.
- [x] Render a clear empty-catalogue state instead of fallback product facts.
- [x] Add standalone Sandbox vs Production HTML Preview.
- [x] Reconcile roadmap, database, test, changelog, decision and known-issue records.

## HO-AI-01 implementation status

- [x] Implement schema-constrained PL/EN/DE/FR proposal contract and validation.
- [x] Implement OpenAI Responses adapter with strict structured output and disabled provider storage.
- [x] Implement deterministic Rules Engine with PASS / REVIEW_REQUIRED / REJECTED and versioned evidence.
- [x] Require product-revision mappings for global materials/finishes and product-scoped approved accessories.
- [x] Reject protected geometry and manufacturer-dimension modifications.
- [x] Implement tenant-scoped proposal persistence, review queue and approval audit events using existing tables.
- [x] Implement CSRF, role checks, rate limits and fail-closed behavior.
- [x] Add Sandbox-only read-only simulation, E2E/unit tests and standalone HTML Preview.
- [x] Update technical and user documentation.

### Deferred activation tasks

- [ ] Configure OpenAI provider/model and secret in Vercel Sensitive Environment Variables after security review.
- [ ] Provision OIDC test provider, test tenant and reviewer identities.
- [ ] Complete authenticated Sandbox UAT for proposal generation, review and approval.
- [ ] Obtain authoritative manufacturer option matrix, revision approval and accessory compatibility evidence.
- [ ] Validate CAD/GLB geometry and provision private storage before any geometry/rendering chapter. Client project-use rights are confirmed; pCon automation/export rights remain separate and unverified.
- [ ] Keep renderer and protected-geometry operations disabled until HO-3D-01 / HO-RENDER-01.

## HO-3D-01

- [x] Add responsive /studio workspace shell and navigation.
- [x] Add procedural illustrative scene with orbit controls.
- [x] Add local-only visual material presets and protected-geometry guardrails.
- [x] Add GSAP and Motion animation layers with reduced-motion CSS fallback.
- [x] Reuse Sandbox deterministic simulation endpoint and existing human approval route.
- [x] Add optional browser speech input with same-origin microphone policy.
- [x] Add standalone HTML Preview and validation coverage.
- [x] Update affected documentation.
- [ ] Complete CI, final Vercel Preview browser validation and visual review.
- [ ] Complete manufacturer geometry validation and private storage checks before certified geometry or publication; project-use rights are confirmed in ASSET_REGISTER.md.
- [ ] Plan isolated renderer worker only in HO-RENDER-01.


## HO-RESTORE-01 follow-up gates

- [ ] Validate browser speech recognition and speech synthesis across supported Chromium browsers and mobile devices.
- [ ] Run live Sandbox Preview E2E and confirm simulation error/success states.
- [ ] Obtain provider credentials and approve a separate live-agent transport design before enabling realtime conversations.
- [ ] Obtain/validate authoritative CAD bytes, coordinate/unit metadata and dimensional geometry before manufacturer-accurate models; project-use rights are confirmed in ASSET_REGISTER.md.


## HO-VOICE-02

- [x] Preserve PR #20 Voice Architect as the base implementation.
- [x] Integrate local Web Audio analysis and synthetic demo behavior without the SVG implementation from PR #19.
- [x] Keep the five-bar visual identity as native HTML elements.
- [x] Add signal metrics, microphone cleanup and reduced-motion behavior.
- [x] Add standalone HTML Preview and E2E assertions.
- [x] Reconcile technical and user documentation.
- [ ] Complete GitHub Actions and Vercel Preview validation.
- [ ] Complete browser visual/UAT review before merge.


## HO-ASSET-REGISTRY-02

- [x] Record client-confirmed project-use rights as RIGHTS_CONFIRMED_BY_CLIENT.
- [x] Register HushFree S/M/L GLB file size, SHA-256 and structural glTF metadata.
- [x] Keep original CAD/GLB binaries out of the public Git repository.
- [x] Extend the existing consultant workspace with Kanban while retaining Inbox and session details.
- [x] Add local browser persistence for synthetic status and notes.
- [x] Add a self-contained HTML preview with JSON import/export.
- [x] Update CI source hydration and preview required-file validation.
- [ ] Complete CI, final Vercel Preview and browser E2E validation.
- [ ] Validate units, origins, axis conventions, mesh bounds and model dimensions against authoritative manufacturer drawings.
- [ ] Provision private object storage before any server-side binary intake or renderer worker.
