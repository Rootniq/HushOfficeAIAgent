# Testing Strategy and Evidence

## Automated runtime checks

- Node.js unit tests validate APP_ENV mapping, expected database role, missing DATABASE_URL and fail-closed OIDC state.
- Next.js production build runs in GitHub Actions.
- HO-TEST-01 adds Playwright Chromium E2E for liveness, readiness fail-closed behavior, dashboard rendering, security headers, robots noindex and mobile layout.
- Static preview/documentation validation checks standalone HTML pages and required project docs.

## Database invariants

database/tests/schema-invariants.sql is read-only. It asserts 38 tables, 20 FORCE-RLS tables, migration history 0001/0002, six baseline roles, empty customer-data tables and least-privilege runtime grants. It is executed against both branches.

## Manual database security evidence

- Tenant A sees only Tenant A session/user/tenant records.
- Cross-tenant session insert is rejected by RLS.
- Cross-tenant child/session relation is rejected by composite FK.
- Auth session is visible only to its owner.
- Tenant administrator can create tenant invitation.
- Consultant invitation creation is rejected by invitation RLS.
- Temporary fixtures are removed after tests.

## Release validation

One chapter = one branch, one PR, one final Vercel Preview and one validation cycle. Required evidence: GitHub Actions PASS, Vercel Preview READY, runtime health/readiness, database branch mapping, Sandbox UAT and documentation consistency. Production smoke test follows merge.

## Current limitations

OIDC callback, secure session lifecycle and tenant transaction wrapper are merged to main. PR run #50 passed the full 9/9 live Sandbox Preview E2E suite. Post-merge run #51 passed unit tests, Next.js build, local browser E2E and read-only Production smoke tests. Provider configuration, Sandbox UAT with a provisioned identity provider and final operational security review remain pending. Customer CRUD, persistent kiosk workflow, live configurator, AI and rendering remain unimplemented. Their tests are not claimed as PASS.


## HO-TEST-01 execution results (2026-12-12)

| Validation | Result | Evidence |
|---|---|---|
| Standalone HTML / required documentation | PASS | GitHub Actions run 49001598103 |
| Node.js unit tests | PASS, 3/3 | GitHub Actions run 49001598103 |
| Next.js production build | PASS | GitHub Actions run 49001598103 |
| Local Playwright Chromium E2E | PASS, 6/6 | GitHub Actions run 49001598103 |
| Live Vercel Sandbox Preview E2E | PASS, 6/6 | GitHub Actions run 49001598103 |
| Live database readiness | PASS | Sandbox role verified, PostgreSQL major 18 |
| Schema invariants | PASS on both branches | Read-only query returned all assertions true |
| Tenant isolation / invitation RLS | PASS in Sandbox | Temporary test fixtures removed |

The live Preview test confirms the actual Vercel Preview is connected to the Neon Sandbox branch with the expected runtime role. The dashboard reports READY. Production branch was validated separately through read-only SQL invariants; no Production customer data was used.

## HO-REPO-01 release automation

- Pull Request: CI reads the final Preview URL from the PR body, waits for Vercel status success and runs the browser suite against the live Sandbox Preview. Readiness must report the Sandbox role and PostgreSQL 18.
- Main push: CI waits for Vercel Production status success and runs the same read-only suite against the stable Production alias. Readiness must report the Production role and PostgreSQL 18.
- These are read-only smoke tests; they do not create or alter customer data.

## HO-BASE-02 UI validation

The Playwright suite adds two browser scenarios:

- Customer kiosk: enter requirements, review the summary, require explicit demo consent, create a local-only handoff preview and verify that no persistence is claimed.
- Consultant workspace: filter synthetic sessions, inspect a session and add an ephemeral note.

Manual checks:
- [ ] Verify both routes at desktop and 390px mobile widths.
- [ ] Confirm demo-only notice is visible on both routes.
- [ ] Confirm no request is made to customer/session APIs.
- [ ] Confirm no real customer data or credentials are present in fixtures.
- [ ] Open `/ho-base-02-preview.html` without network dependencies.


## CI source hydration manifest

The GitHub Actions workflow retrieves application source through the Contents API before build/test. Every new route, component and public preview added to an increment must be included in both the workflow retrieval manifest and `APP_REQUIRED_FILES` in `scripts/validate_preview.py`. HO-BASE-02 adds the kiosk/workspace routes, shared component and standalone HTML preview to both lists.


## HO-SEC-02 validation additions

- Node unit tests cover PKCE generation, encrypted state integrity/expiry, strong OIDC configuration, RS256 signature/JWKS validation, issuer/audience/nonce checks, mock-provider discovery/token exchange for Basic and Post client authentication, and rejection of unsigned tokens.
- Playwright verifies CSP nonce headers and fail-closed behavior while OIDC variables are absent: login returns 503, session returns 401, logout and tenant switch reject missing CSRF.
- Schema invariants are branch-aware: Production remains at 38 tables with migrations 0001/0002; Sandbox has 39 tables with migrations 0001/0002/0003; Production remains at 38 tables with migrations 0001/0002. Both retain 20 FORCE-RLS tables, no user/session/invitation fixtures and least-privilege checks. Sandbox additionally verifies SECURITY DEFINER function grants and rate-limit table isolation.
- Sandbox-specific SQL tests must exercise active identity lookup, session creation/rotation/revocation, membership selection and transaction-local tenant isolation using temporary synthetic fixtures that are removed in the same transaction.
- No Production schema changes or login activation are part of Preview validation. The local E2E suite passed on the HO-SEC-02 head; the live Preview suite must use the stable Vercel branch alias to ensure it tests the latest commit.

## HO-SEC-02 final validation record

- GitHub Actions run #50: SUCCESS on final PR head 557ff00f8edf4c844eef8fcefd3b0c650036408a2cc98fc9b2bb0488e8ff03d3.
- Node.js unit tests: 9/9 PASS, including OIDC discovery, PKCE, state envelope, RS256 signature/JWKS, issuer/audience/authorized-party/nonce checks, Basic/Post client authentication and fail-closed configuration.
- Next.js 16.4 production build: PASS.
- Local Playwright Chromium E2E: 9/9 PASS.
- Live Vercel Sandbox Preview E2E: 9/9 PASS against the stable branch alias after the kiosk CSP nonce rendering fix.
- GitHub governance/required-file validation: PASS.
- Neon Sandbox migration 0003, schema invariants and synthetic tenant isolation/session lifecycle tests: PASS; all temporary fixtures removed.

## HO-SEC-02 post-merge validation (2026-12-13)

- PR #9 merged as af86edc32f193bcbed196101eaa121c34466c0e04209e033ed5f103c224f222c.
- GitHub Actions run #51: SUCCESS.
- Unit tests, Next.js production build and local Playwright browser E2E: PASS.
- Vercel Production deployment for the merge commit: READY in FRA1.
- Read-only Production E2E smoke tests: PASS.
- PR-specific live Sandbox Preview E2E was executed on run #50 (9/9); it is intentionally skipped on the post-merge push workflow.

## HO-SEC-02 documentation closure validation

- PR #10: merged after GitHub Actions run #52 SUCCESS; Preview deployment READY and live Sandbox Preview E2E PASS.
- Post-merge GitHub Actions run #53: SUCCESS, including read-only Production E2E smoke tests.
- Vercel Production deployment for current main commit 0acae818c23c820a345ef8362822e7a704b260851ab9d6bee418818b3ef99f4d: READY in FRA1.
- No Neon schema/data changes, no OIDC credential changes and no Production migration.
- Runtime error aggregation: no errors reported in the last 24 hours.
- No Production database migration or OIDC login activation occurred.
- Production schema invariants: PASS, 38 tables and migrations 0001/0002; no migration or runtime changes made.


## HO-PROD-01 validation coverage

- Unit tests validate required product identity, revision, dimensions, finish references, collection types and SHA-256 metadata.
- Playwright covers the Product Intelligence page, Hushfree M baseline, safe catalogue API response and admin fail-closed behavior.
- Database invariants now assert migration 0004, 42 Sandbox tables, 23 FORCE-RLS tables, no direct runtime access to governance tables, restricted function grants and the Hushfree M draft seed.
- Asset review rules require stored bytes and rights evidence before approval.
- Sandbox authenticated UAT remains pending because OIDC provider credentials are not configured.
- Production remains read-only and unchanged.


## HO-PROD-01 live Preview test correction

- Product Intelligence E2E verifies the Hushfree M baseline on the overview tab, then explicitly opens the `Materiały i warianty` tab before asserting the `UNVERIFIED` material status.
- This follows the real user flow and avoids asserting hidden tab content while retaining the source-governance assertion.


## HO-PROD-01 database verification correction

- `database/tests/schema-invariants.sql` is the shared baseline query for both Neon branches. It does not reference catalogue tables that are intentionally absent from Production.
- `database/tests/schema-invariants-sandbox.sql` is Sandbox-only and checks migration 0004, Hushfree M seed counts, quarantine state, RLS and restricted function grants.
- GitHub Actions does not connect to Neon or execute either database query. The live Preview E2E suite verifies the deployed application and its Sandbox runtime connection, not the complete SQL invariant suite.
- CI now runs `scripts/validate_sql_migrations.py`, a static guard for malformed or unbalanced PostgreSQL dollar-quote delimiters. This is not a substitute for executing migrations against PostgreSQL.
- Audit initially found the Sandbox catalogue objects without a `0004_catalogue_governance` ledger row. The row is now recorded with the verified GitHub blob SHA. The shared baseline query passes on both branches, and every Sandbox-only catalogue assertion passes. No Production database changes were made.


## HO-TEST-02 environment-aware catalogue validation (2026-12-13)

| Environment | Database readiness | Catalogue API expectation | UI expectation |
|---|---|---|---|
| Local without DATABASE_URL | Not ready | HTTP 503 `catalogue_unavailable` | Database-unavailable message, no fallback product |
| Neon Sandbox | Ready | HTTP 200; HUSHFREE-M draft is present | Hushfree M draft and unverified source data |
| Neon Production | Ready | HTTP 200; `products` is an empty array | Explicit `Katalog jest pusty` state, no Hushfree M heading or source revision |

The Production empty-catalogue case is intentional. Do not use `EXPECT_DATABASE_READY` alone to infer that a product must exist. Test the environment boundary separately from connection readiness. Production E2E remains read-only.

## HO-AI-01 validation matrix

- Schema unit tests: valid proposal, missing/extra fields, unsupported locale and operation.
- Demo unit tests: multilingual intent extraction, locale fallback and no fabricated catalogue codes.
- Provider unit tests: configuration gating, refusal/empty response handling, strict JSON Schema request, mock Responses API and output validation.
- Rules Engine unit tests: product/revision state, active rule versions, block/review predicates, explicit product mapping, accessory scoping, unsupported predicates and protected geometry.
- E2E: design-agent page, Sandbox-only deterministic simulation, Production no-product state, simulation 404 in Production, unauthenticated queue/write/decision APIs fail closed.
- Existing build, Node tests, Playwright and SQL invariants remain required.

Live OpenAI generation and authenticated approval UAT are deferred until provider secrets, OIDC and a test tenant identity are configured. These are activation gates, not implementation blockers. No live provider call is made by CI.

## HO-3D-01 validation

- Unit tests cover the demo scene descriptor, protected geometry rejection, local visual operation allowlist and fail-closed unknown operations.
- Playwright covers Studio route rendering, protected geometry disclosure, local material preset state, disabled persistence and mobile layout.
- Build validation checks client-only dynamic import of the WebGL scene and dependency resolution.
- Standalone preview validation checks the self-contained HTML artifact and required source files.
- Sandbox live E2E may call only the existing deterministic simulation endpoint. Production smoke tests must not create data or call the Sandbox-only endpoint.


## HO-RESTORE-01 validation scenarios

- Open `/voice` and verify the white splash surface, wordmark and five idle bars with heights 44/152/114/74/26 px.
- Verify responsive layout at desktop and mobile widths and reduced-motion behavior.
- Verify text entry enables simulation only for a non-empty prompt; ensure loading, validation result and error states are visible.
- Verify microphone interaction is user initiated, unsupported browsers retain text fallback, and permission/recognition errors do not break the page.
- Verify speech synthesis test and spoken response are optional and do not block text workflow.
- Verify successful simulation links to `/studio` and does not mutate geometry or persist configuration.
- Verify standalone `/ho-restore-01-preview.html` loads without project runtime; API validation is explicitly unavailable in standalone mode.

## HO-RESTORE-01 CI revalidation record (2026-12-18)

- PR #20 governance metadata was corrected to use the required `## Chapter`, `## Scope`, `## Validation` and `## Merge decision` headings, with the final Preview URL on its own `Preview URL:` line.
- GitHub Actions run #84 failed at the governance metadata step because its original `pull_request` event payload still contained the pre-correction PR body. Re-running that workflow attempt reused the original event payload and therefore did not validate the corrected PR description.
- The corrected PR body must be evaluated by a new `pull_request` synchronize event. The new run is the authoritative governance result; run #84 is retained as historical evidence only.
- Do not interpret a successful Vercel deployment as CI validation. Build, unit, local browser E2E and live Preview E2E are PASS only when their respective steps complete successfully.
- Production remains unchanged and is not part of this revalidation.


## HO-VOICE-02 validation

- Verify `/voice` renders exactly five native visualizer bars and no SVG element.
- Verify synthetic demo mode updates the five bars and signal metrics without requesting microphone access.
- Verify microphone permission is requested only after explicit activation and that Stop/reset/unmount stops media tracks and animation frames.
- Verify unsupported microphone/Web Audio APIs and permission denial return a usable text workflow.
- Verify the prompt textarea has a visible keyboard focus indicator and reduced-motion disables bar transforms and CSS motion.
- Verify the standalone `/ho-voice-02-preview.html` works without Next.js and does not call API endpoints.
- Do not claim LiveKit, agent audio, audio upload or Production behavior is tested.


## HO-ASSET-REGISTRY-02 validation matrix

- Unit/static: verify JSON asset manifest parses, includes S/M/L IDs, SHA-256, byte sizes, client rights flag and explicit unverified geometry fields.
- Preview: validate `apps/web/public/ho-asset-registry-02-preview.html` as self-contained HTML5 without external script/style/image URLs; verify localStorage, tab navigation, Kanban moves and JSON import/export.
- E2E: verify consultant workspace renders four Kanban lanes, moving a synthetic record persists after reload, existing Inbox/details still work, and consultant notes persist locally after reload.
- Security: assert no customer/session API writes, no secrets, no GLB/CAD bytes committed, no Neon writes or Production migrations.
- Geometry: current evidence is limited to GLB container/header and embedded glTF JSON structural inspection. Units, axes, origin, scale, mesh bounds and dimensions remain NOT_VERIFIED.
- Live Preview and full CI status are pending until the increment PR is opened and deployment validates.


## HO-ASSET-REGISTRY-02-R1 CI correction (2026-12-21)

- Updated the consultant workspace E2E scenario to open the existing `Inbox i szczegóły` view explicitly. The previous assertion clicked the Handoff status filter and incorrectly expected that action to open a session detail.
- Scoped standalone Preview assertions to the Handoff and Weryfikacja lanes and the card title element. The previous global text locator matched the same title in multiple rendered areas and failed Playwright strict mode.
- The PR governance validator requires a standalone `Preview URL: https://...` line in the PR body. Run #94 is retained as historical evidence; final validation must use a new pull_request event after the final Preview URL is current.
- Final local and live Preview E2E outcomes remain pending until the corrected commit and current Vercel Preview have been validated.


### HO-ASSET-REGISTRY-02-R1 follow-up selector correction

- The first corrected run confirmed the Inbox test and initial Handoff lane selector pass. It then exposed a second strict-mode ambiguity because the Weryfikacja lane already contains DEMO-1041.
- The moved-card assertion now scopes to the unique card containing DEMO-1042 before checking its title. Product behavior is unchanged.
- Final CI closure remains pending.


## HO-BRAND-01 visual validation
- Check primary buttons, active navigation, links and focus states use the official Dark Blue palette.
- Check secondary emphasis uses official Dark Red without replacing success/warning/error semantics.
- Check Dashboard, Studio, Voice Architect, Design Agent, Workspace and standalone previews at desktop and mobile breakpoints.
- Verify product finish swatches remain unchanged and keyboard focus remains visible.
