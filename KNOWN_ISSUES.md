# Known Issues and Release Blockers

## Current release gates

1. OIDC provider issuer, client ID/secret, callback URI and staff identity are not configured. The OIDC runtime is deployed but login remains fail-closed.
2. Neon Sandbox has migration 0003; Neon Production remains at migrations 0001/0002 and 38 tables. Production migration 0003 requires separate approval.
3. Sandbox UAT with a provisioned test identity provider and final operational security review remain outstanding.
4. The kiosk and consultant workspace remain demo-only. Real customer persistence, customer CRUD and live consultant delivery are not enabled.
5. Manufacturer Hushfree M geometry and configuration facts require validation against authoritative product documentation. ASSET_REGISTER.md inventories supplied DWG and reference imagery, but the DWG geometry has not been validated and project-use authorization for supplied assets is confirmed by the client; geometry remains unvalidated and pCon automation/export rights are not inferred.
6. Product finish codes, accessory options, compatibility/clearance rules and current product revision require authoritative confirmation before publication.
7. pCon API/automation rights are unverified; manual import/export remains the only approved boundary.
8. package-lock.json is not yet committed. CI/Vercel currently install pinned package versions over the network.
9. Server-enforced GitHub branch protection/rulesets are not confirmed. Current branch metadata reports protected=false; manual governance controls are compensating controls only.
10. Distributed retention cleanup, security event auditing, backup/restore and incident response runbooks remain incomplete.
11. Vercel Hobby observability/retention limits constrain access to detailed historical runtime logs.

## Verified and closed

- HO-SEC-02 PR #9 merged to main as af86edc32f193bcbed196101eaa121c34466c0e04209e033ed5f103c224f222c; documentation closure PR #10 merged as 0acae818c23c820a345ef8362822e7a704b260851ab9d6bee418818b3ef99f4d.
- GitHub Actions run #50 passed full PR validation, including 9/9 live Sandbox Preview E2E tests.
- GitHub Actions run #51 passed post-merge unit/build/local browser checks and read-only Production E2E smoke tests; documentation PR run #52 and post-merge run #53 also passed.
- Vercel Production deployment for the merge commit is READY in FRA1; no runtime errors were reported in the last 24 hours.
- Neon Sandbox migration 0003, schema invariants and synthetic identity/session/tenant-isolation tests passed; temporary fixtures were removed.
- Neon Production remains unchanged at 38 tables, migrations 0001/0002 and 20 FORCE-RLS tables. Sandbox has 39 tables, migrations 0001/0002/0003 and 20 FORCE-RLS tables. All product catalogue and asset tables are currently empty in both environments.
- Separate Sandbox and Production branches and branch-specific least-privilege runtime roles are provisioned.
- The standalone HO-SEC-02 Preview is retained at /ho-sec-02-preview.html.

## HO-BASE-02 demo boundary

- /kiosk and /workspace use synthetic fixtures and local browser state only.
- No real persistence, customer API, production customer data or consultant notification is available.
- Do not enter personal, confidential or customer information into these demonstrations.

## Public repository exposure

The repository is Public by owner decision. Treat all Git history as permanently disclosed. Never commit original manufacturer CAD/3D files, customer records, credentials, private supplier documents or unapproved assets. Rotate any credential if it is ever committed.

## Repository governance limitation

Branch protection/rulesets are not confirmed as server-enforced. CODEOWNERS, PR templates, governance metadata validation, CI, live Sandbox Preview E2E and read-only Production E2E provide compensating controls, not equivalent protection.

## Resolved during HO-SEC-02

- Kiosk dynamic rendering now permits per-request CSP nonce injection while retaining strict CSP without unsafe-inline.
- CI now uses the stable Vercel branch alias for live Preview E2E instead of a stale pull-request deployment URL.
- PR #9 was merged and post-merge Production smoke validation passed.

## HO-PROD-01 known limitations

- OIDC provider credentials are absent. Administrative catalogue import and approval APIs are implemented but cannot pass authenticated Sandbox UAT yet.
- No private object storage adapter is provisioned. Supplied binaries are not copied into the application; intake records are metadata-only.
- Client authorization for project use of supplied HushOffice images, CAD and GLB files is confirmed in ASSET_REGISTER.md. Legacy Sandbox intake rows remain quarantined pending reconciliation of stored-object and evidence fields. pCon API/automation/export rights remain unverified.
- Original HUSH FREE M.dwg bytes are not present in the current attachment runtime. The asset record is metadata-only.
- No manufacturer-approved configuration matrix, accessory compatibility matrix or component part IDs have been supplied.
- The Hushfree M product and revision remain draft/pending in Sandbox only. Production catalogue is intentionally empty. Finish records remain unverified. The compatibility policy deliberately returns REVIEW_REQUIRED.
- The catalogue UI uses a schematic CSS representation, not the existing renderer or certified product geometry.
- Production remains at migrations 0001/0002. Sandbox is at migration 0004.


## HO-PROD-01 migration and validation reconciliation

- Resolved 2026-12-13: corrected the PL/pgSQL dollar-quote delimiter and reconciled the Sandbox `0004_catalogue_governance` ledger row using the verified GitHub blob SHA.
- Resolved 2026-12-13: split shared baseline invariants from Sandbox-only catalogue assertions. Both scripts now pass on their intended branches.
- CI validates SQL dollar-quote balance. Database invariants remain explicit read-only branch checks, not part of GitHub Actions.
- Resolved: PR #13 and PR #15 are merged; owner-authorized review waiver was recorded. Remaining governance risk: GitHub `main` is not protected by a server-enforced branch rule. Compensating controls are not equivalent to branch protection.


## HO-TEST-02 validation correction (closed)

PR #15 corrected the environment-aware Production E2E assertion and the catalogue empty state. Post-merge GitHub Actions run #73 passed, including Production smoke E2E. Production returns HTTP 200 with an empty products array by design. No Production migration or data write occurred.


## HO-AI-01 activation gates (not code blockers)

- OpenAI provider credentials and model selection are not configured. Live generation stays disabled until Vercel Sensitive Environment Variables are provisioned and reviewed.
- OIDC issuer/client credentials, callback and test tenant identities are not configured. Live proposal generation and human approval remain fail-closed until Sandbox UAT.
- Current Hushfree M product and revision are draft/pending. The active compatibility rule requires review; no manufacturer-certified proposal can pass.
- Global material/finish rows lack product-revision mapping. Approved status alone does not permit PASS.
- Manufacturer accessory matrix, CAD geometry and private asset storage remain unverified. Project-use rights for supplied assets are client-confirmed; pCon automation/export rights are separate. No renderer or geometry write path is enabled.

## HO-3D-01 limitations

- The /studio 3D scene is procedural illustrative geometry, not manufacturer CAD or a dimensionally validated model.
- Local finish swatches are visual-only and do not imply catalogue availability, manufacturer compatibility or orderability.
- Persistent configuration, export, production rendering and geometry editing are not enabled.
- Live AI generation and authenticated approval remain subject to the existing OpenAI/OIDC configuration and Sandbox UAT gates.
- Browser speech recognition depends on browser support and explicit microphone permission. Text entry is the supported fallback.
- The detailed runtime observability window remains constrained by the Vercel Hobby retention policy.


## HO-RESTORE-01 known limitations

- Browser speech recognition availability and language quality vary by browser, operating system and microphone permission. Text entry is the fallback.
- Browser speech synthesis voices and quality vary by device. Spoken output is non-essential.
- Proposal simulation depends on the existing Sandbox endpoint and configured services. No live AI agent session or audio streaming is implemented.
- The 3D scene remains illustrative procedural geometry, not manufacturer CAD.


## HO-VOICE-02 limitations

- Browser microphone access requires a secure context and explicit permission. Unsupported APIs or denied permission must leave text entry usable.
- Speech recognition and speech synthesis availability and language quality vary by browser and operating system.
- Audio analysis is local-only and is not an AI agent connection. LiveKit transport, server-issued tokens, raw audio upload and persistence are not implemented.
- Reduced-motion preference disables continuous bar transforms; signal metrics remain available.


## HO-ASSET-REGISTRY-02 status and remaining limitations

- Rights for materials supplied for this project are confirmed by the client and recorded as RIGHTS_CONFIRMED_BY_CLIENT. This is not a third-party legal opinion or a blanket redistribution license.
- HushFree S/M/L GLB containers and embedded structure have passed preliminary checks. Unit system, origin, axis convention, real-world scale, mesh bounds and manufacturer dimensions remain unverified.
- The personal workspace uses synthetic seed records and localStorage only. It is not a multi-user CRM and does not synchronize between browsers.
- The standalone Preview supports JSON import/export to transfer state manually. A local `file://` HTML page does not directly consume protected application APIs.
- Private object storage, server-side binary intake/scanning and renderer worker remain separate infrastructure work.
- pCon API/automation and export rights are not inferred from the client's approval of supplied project files.


## HO-ASSET-REGISTRY-02-R1 validation status

- Historical CI run #94 failed because the governance check evaluated a PR event payload without the final Preview URL line.
- Historical CI run #95 exposed two stale/ambiguous Playwright assertions. The test corrections are committed in HO-ASSET-REGISTRY-02-R1.
- The corrected assertions do not change product behavior: they follow the existing Inbox navigation and scope the Preview title to its unique Kanban lane.
- Closure is pending a fresh governance event, local E2E, Vercel Preview E2E and current Preview verification.


- The first HO-ASSET-REGISTRY-02-R1 correction left one destination-lane selector ambiguous because another synthetic record already occupied Weryfikacja. The assertion is now scoped by the moved record ID; final validation is pending.


## HO-AI-VISUAL-01: binary source transfer pending

The supplied CAD/DWG/3DS/MAX/RFA/ADSKLIB/GLB inventory and hashes are recorded in `ASSET_SOURCE_INVENTORY.md`. Neon Sandbox bucket `hushoffice-cad-assets` exists, but object listing was empty at last check. The connected Neon tools expose presigned URL creation but not a raw binary upload operation. The execution runtime previously failed DNS resolution for the Neon storage endpoint. No asset may be treated as imported, validated or renderer-connected until a successful upload and read-after-write hash check. Do not fall back to Vercel Blob, public GitHub binaries, synthetic geometry or a new worker/service.
