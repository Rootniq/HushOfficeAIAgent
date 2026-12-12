# Known Issues and Constraints

## Repository and infrastructure

| ID | Issue | Severity | Status | Remediation |
|---|---|---|---|---|
| HO-KI-001 | No HushOffice Vercel project / deployment found in audit dated 2026-12-12 | High | BLOCKED | Provision and bind project in HO-DEP-01 |
| HO-KI-002 | No dedicated HushOffice Neon project found | High | BLOCKED | Provision under HO-DB-01 after architecture review |
| HO-KI-003 | No HushOffice ElevenLabs agent found | Medium | OPEN | Decide if ElevenLabs is required; create only after approval |
| HO-KI-004 | GitHub branch protection / rulesets not verified by available connector | Medium | UNKNOWN | Verify via GitHub settings/API before merge |
| HO-KI-005 | No application source or CI workflow exists yet | High | EXPECTED | Application foundation follows architecture and environment chapters |

## Product data and IP

| ID | Issue | Severity | Status | Remediation |
|---|---|---|---|---|
| HO-KI-006 | No official manufacturer CAD / GLB supplied | Critical | BLOCKED | Obtain one approved representative product asset |
| HO-KI-007 | Formal product compatibility rules not supplied | Critical | BLOCKED | Obtain signed-off rule matrix and owner |
| HO-KI-008 | Rights / licensing evidence for product assets is incomplete | High | OPEN | Legal / IP review before ingestion |
| HO-KI-009 | Approved material and color library not supplied | High | OPEN | Obtain approved codes, references and usage limits |
| HO-KI-010 | Geometry and visual QA tolerances not agreed | High | OPEN | Define with product / engineering owner |

## Prototype limitations

- Sales & Product Studio HTML is a single-file demonstration. It uses demo catalog records, in-memory session data and mock adapters.
- The PRD explicitly excludes production SSO, certified catalog / pricing and durable backend from MVP prototype scope.
- The prototype's browser-side provider integration and key placeholder are not a production security design.
- The Enterprise 3D Copilot prototype uses procedural geometry and browser-side Three.js. It is not evidence of manufacturer CAD accuracy.
- UI QA labels in the prototype are not backed by a verified geometry / material QA pipeline.
- External CDNs are used by the supplied HTML prototypes. The HO-ARCH-01 architecture preview is intentionally self-contained and does not use external dependencies.

## Portfolio reuse constraints

- The HO-P0 audit identified useful YourSauna patterns but did not approve source-code transfer.
- \`WebGL3D.tsx\` was reported with \`// @ts-nocheck\`; it is not approved as a ready-to-copy component.
- No runtime coupling to Nexora, MACE or YourSauna is allowed.

## Release gate

Any critical blocker affecting product identity, geometry, rights or compatibility prevents a manufacturer-accurate PoC claim. Use a clearly labelled demo or proxy mode until evidence is available.

## HO-ARCH-01-R1 limitations

- pCon.box was not fully interacted with programmatically; screenshots and public entry point only.
- No public pCon API, export automation or permission for automated access verified.
- Supplied DWG header is AC1027, but geometry, units, coordinate system, layers and dimensions are unvalidated.
- Product images are references, not source geometry. Gemini-generated image is concept-only.
- Archive contains no verified GLB/FBX/USDZ/PBOX export.
- Asset ownership and derivative/distribution rights not established.
- Manufacturer page says current technical specifications and options should be confirmed with current technical documentation or an authorized representative.
- Configurator journey is architecture/UX specification only; no working configurator, CAD importer, AI design agent or renderer exists.

## HO-ENV-01 known limitations

- Vercel Hobby does not expose deployment policy controls; a `pro_plan_required` response prevented disabling Git-sourced deployments selectively.
- GitHub branch protection returned 403 and repository rulesets are unavailable on the current plan.
- Neon rejected custom suspend timeout and extended audit-log settings; provider defaults remain.
- Database branches are connected and role-tested, but the application schema is empty. No migrations, RLS or tenant policies exist yet.
- Vercel Production can publish the static preview after a main merge. This is not an application backend release.
- No auth signing secret, AI provider key, ElevenLabs key, object storage or rendering worker credentials are configured.
- Connection strings are direct Neon endpoints; pooled connection strategy must be evaluated before high concurrency serverless workloads.

## HO-DB-01 known limitations

- Database schema is provisioned, but the application API does not yet set transaction-local `app.tenant_id` / `app.user_id`; do not expose database credentials to browsers or connect a live tenant workflow before HO-SEC-01.
- RLS is defense-in-depth and relies on a trusted server to set tenant context only after authentication and membership checks.
- Authentication provider integration, tenant bootstrap flow and role assignment workflow are not implemented.
- No production product catalogue data, official CAD assets or customer data have been seeded.
- Retention, deletion, redaction and backup/restore runbooks remain pending.
- Connection strings are direct Neon endpoints; pooled connection strategy must be evaluated before high concurrency serverless workloads.

## HO-SEC-01 known limitations

- OIDC provider is not selected/configured. No issuer, client ID, client secret, redirect URI or staff identity exists yet.
- Auth database tables and RLS are ready, but no application callback/session runtime exists. Staff access remains disabled.
- The PRD's Consultant/Admin modal is a demo role selector only and must not be used for production authorization.
- app.user_id and app.tenant_id transaction context must be set by a trusted server after token verification and active membership checks. This integration is pending HO-BASE-01.
- CSRF, CORS, CSP, HSTS and distributed rate limiting are specified but not yet enforced by an application runtime.
- MFA enforcement depends on provider claims and organization policy; no provider configuration exists.

## HO-BASE-01 known limitations

- The application runtime is a foundation dashboard, not the complete Sales & Product Studio or 3D Copilot.
- OIDC credentials are not configured and staff login remains disabled.
- No tenant-facing CRUD endpoints are exposed. The database readiness route is read-only and does not establish tenant context.
- CSP nonce integration, CSRF, CORS allowlist, distributed rate limiting and redacted structured logging remain pending.
- npm package versions are pinned in package.json, but a lockfile has not yet been generated because the available authoring environment has no npm registry connectivity. CI and Vercel perform network-enabled installs; reproducible lockfile is a follow-up.
- No AI provider, storage adapter, render worker or product CAD importer is connected.
