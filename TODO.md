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
- [ ] Obtain/verify manufacturer-authorized rights for processing, conversion, rendering and distribution of each asset.
- [ ] Validate CAD/GLB units, origin, scale, coordinate system, geometry integrity and dimensional accuracy in isolated tooling.
- [ ] Obtain authoritative component IDs, finish/color codes and variant definitions.
- [ ] Obtain formal accessory/equipment compatibility, clearance and construction rules.
- [ ] Define deterministic configuration validation outcomes and traceable rule versions.
- [x] Register supplied reference-image and pCon screenshot metadata with SHA-256, accuracy class, rights unknown and quarantine state.
- [ ] Register approved geometry/material binaries after private storage and rights evidence are available.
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

1. HO-AI-01: schema-constrained AI Design Agent and deterministic RulesEngine integration.
2. HO-3D-01: protected geometry scene assembly, visualization and QA.
3. HO-RENDER-01: isolated rendering worker, queue, artifacts and approval pipeline.

Do not start HO-AI-01, HO-3D-01 or HO-RENDER-01 before HO-PROD-01 establishes verified product data, configuration rules and approved assets.

## HO-PROD-01 remaining release gates

- [ ] Provision a non-production OIDC provider and platform_admin test identity.
- [ ] Complete authenticated Sandbox UAT for import staging, batch approval/rejection and asset review.
- [ ] Provision private object storage and a server-side upload/scan adapter before accepting asset binaries.
- [ ] Obtain documented rights and permitted-use evidence for each asset before approval.
- [ ] Obtain manufacturer-approved Hushfree M option matrix and accessory compatibility rules.
- [ ] Obtain and validate original DWG/GLB/FBX bytes, units, coordinate system and dimensions in isolated tooling.
- [ ] Keep Production at migrations 0001/0002 until separate release approval.
