# Testing Strategy and Acceptance

**Status:** test strategy for future implementation. No application test suite is present yet.

## 1. Test layers

| Layer | Scope | Evidence |
|---|---|---|
| Unit | RulesEngine, parsers, state transitions, validators | Automated test report |
| Contract | API schemas, adapters and worker messages | Contract test results |
| Integration | PostgreSQL, object storage, queue, AI adapter | Sandbox integration report |
| Asset validation | GLB structure, dimensions, checksum, provenance | Asset validation report |
| Geometry | Protected dimensions, doors, glazing and technical details | Numeric / structural comparison |
| Visual regression | Camera, materials, output consistency | Reference captures and diffs |
| Security | RBAC, secrets, consent, uploads and environment isolation | Security test report |
| Performance | Session response, 3D interaction, render throughput | Measured benchmark |
| UAT | Visitor, consultant and admin workflows | Signed Sandbox UAT checklist |

## 2. PRD-derived MVP scenarios

The supplied PRD's DiagnosticsRunner examples and acceptance requirements are the baseline for Sales & Product Studio:

- Missing users_count or use_case_code returns INSUFFICIENT_DATA and handoff.
- No published product within capacity returns NO_CATALOG_MATCH and handoff.
- A capacity and use-case match returns an explainable candidate.
- Unsupported standard equipment requires handoff.
- Any custom_equipment entry requires consultant review.
- Voice mode cannot start without explicit microphone consent.
- Kiosk inactivity timeout defaults to 180 seconds.
- Session summary can be exported as HTML and JSON.
- Lead handoff requires explicit contact consent.
- Demo catalog records remain marked is_demo=true.

The PRD also names example demo SKUs DEMO-POD-01 and DEMO-MEET-02. They are fixtures only, not real catalog claims.

## 3. 3D and rendering acceptance scenarios

- Asset checksum matches the registered SHA-256.
- Asset rights and provenance are present and approved.
- Asset accuracy class is explicit.
- Exact geometry claims require manufacturer CAD or an explicitly approved equivalent.
- Dimensions, door structure, glazing and technical component placement remain within manufacturer-approved tolerances.
- Materials and accessories are allowed by the active rule set.
- Creative environment changes do not alter the protected product region.
- A failed critical QA check blocks release.
- REVIEW requires human approval.
- Render artifact references immutable scene and asset versions.

Numeric tolerances, target resolutions and performance thresholds must be set with the product owner / manufacturer, not invented by engineering.

## 4. Test data policy

- Demo records must be synthetic and clearly marked.
- Never seed production with example personal data from the prototype.
- Use synthetic contact records for automated tests.
- Do not store raw voice recordings in test fixtures.

## 5. CI and Preview checks

- Formatting, lint and type checking.
- Unit and contract tests.
- Dependency and secret scanning.
- Build verification.
- Asset validation where assets are changed.
- Standalone HTML Preview validation.
- Preview smoke tests.
- Sandbox UAT evidence before merge.

## 6. Chapter evidence

Each chapter records: commit SHA, PR URL, CI run IDs, Preview URL or documented infrastructure blocker, test results, UAT actor/date, unresolved issues and GO / NO-GO decision.

## 7. Current validation result

HO-ARCH-01 is documentation and preview only. There are no application unit, integration or runtime tests to report. Documentation consistency and HTML static validation must be completed before merge.

## 8. HO-ARCH-01-R1: Hushfree M test scenarios

| ID | Scenario | Expected |
|---|---|---|
| HFM-001 | Load product baseline | Facts retain source/revision |
| HFM-002 | Unsupported finish | Deterministic reject/review |
| HFM-003 | Change enclosure/door/glass | Protected geometry blocks |
| HFM-004 | Move furniture without clearance evidence | REVIEW_REQUIRED |
| HFM-005 | Unknown accessory | Reject unknown ID |
| HFM-006 | Polish prompt | Preserve intent and assumptions |
| HFM-007 | Malformed CAD | Quarantine and fail safely |
| HFM-008 | DWG unknown units | Stop pending unit confirmation |
| HFM-009 | Duplicate file | SHA-256 identifies duplicate |
| HFM-010 | AI alters dimensions | Server rules reject |
| HFM-011 | Missing rights evidence | Block publication |
| HFM-012 | Manual pCon export | Record format, hash, metadata and rights; do not infer API provenance |

No CAD geometry test is PASS until the supplied DWG has been inspected for units, coordinate system, layers, geometry and dimensions. AC1027 header indicates a DWG format generation only, not geometry validity.

## Repository-level automated validation

`python3 scripts/validate_preview.py` checks the HTML5 entry point, tab/panel ID parity, absence of external runtime dependencies and presence of the 16 mandatory project documents. GitHub Actions runs the same check for pull requests to `main` and pushes to `main`. This validates the standalone architecture preview only; it is not CAD, API, database or production application QA.

## 9. HO-ENV-01 environment validation

| ID | Test | Result |
|---|---|---|
| ENV-001 | Neon project exists in eu-central-1 | PASS |
| ENV-002 | Production and Sandbox branches are separate and ready | PASS |
| ENV-003 | Production connection resolves to `hushoffice_prod_app` | PASS |
| ENV-004 | Sandbox connection resolves to `hushoffice_sandbox_app` | PASS |
| ENV-005 | Both branches report PostgreSQL 18.7 | PASS |
| ENV-006 | Vercel DATABASE_URL values have separate target scopes | PASS, sensitive values masked |
| ENV-007 | APP_ENV values map to Production and Sandbox scopes | PASS |
| ENV-008 | Application schema exists | NOT RUN, no migration yet |
| ENV-009 | Application role cannot access other branch | PASS by branch-specific role inventory; cross-branch credential attempt not performed |
| ENV-010 | Production app deployment and DB use | NOT RUN, runtime not implemented |

Do not infer application readiness from infrastructure connectivity alone.

## 10. HO-DB-01 database validation

| ID | Test | Result |
|---|---|---|
| DB-001 | Migration creates domain tables | PASS, 36 tables on each branch |
| DB-002 | RLS enabled and forced | PASS, 18 tables on each branch |
| DB-003 | Sandbox app catalog SELECT / INSERT | PASS / DENIED |
| DB-004 | Sandbox app operational session INSERT | GRANTED |
| DB-005 | Migration history hidden from runtime | PASS, no SELECT privilege |
| DB-006 | Audit log append-only runtime scope | PASS, INSERT granted, UPDATE denied |
| DB-007 | RLS tenant visibility | PASS, tenant A sees only its own test rows |
| DB-008 | Cross-tenant session insert | PASS, rejected by RLS |
| DB-009 | Cross-tenant child/session relation | PASS, rejected by composite FK |
| DB-010 | Production app grants and RLS | PASS, same checks on Production |
| DB-011 | Schema parity | PASS, structural schema identical; only environment role ACL names differ |
| DB-012 | Migration history fingerprint | PASS, same version/checksum recorded on both branches |
| DB-013 | Test fixture cleanup | PASS, temporary tenant/user/session fixtures removed |

No production customer data was used. Six static RBAC role definitions are seeded in both branches. Runtime API integration and transaction-local tenant context remain unimplemented and belong to HO-SEC-01.

## 11. HO-SEC-01 security validation

| ID | Test | Result |
|---|---|---|
| SEC-001 | Migration 0002 applied to Sandbox | PASS |
| SEC-002 | Migration 0002 applied to Production | PASS |
| SEC-003 | Auth session self-scope | PASS in Sandbox, current user sees own session only |
| SEC-004 | Tenant admin creates invitation | PASS in Sandbox |
| SEC-005 | Consultant creates invitation | DENIED by RLS in Sandbox |
| SEC-006 | Token storage | PASS, only token hash column exists |
| SEC-007 | Expiry and single pending invitation constraints | PASS, DB constraints/index present |
| SEC-008 | Schema parity | PASS, 38 tables / 20 FORCE-RLS on both branches |
| SEC-009 | OIDC callback and browser session | NOT RUN, runtime not implemented/provider not configured |
| SEC-010 | CSRF/CORS/security headers | SPECIFIED, runtime validation in HO-BASE-01 |

No live staff credentials were issued. No tenant/user fixture remains after tests.

## 12. HO-BASE-01 runtime validation

- Node.js 22 runtime pinned in `.nvmrc` and Vercel project configuration.
- Unit tests cover allowed APP_ENV values, branch-specific expected runtime roles, missing DATABASE_URL and fail-closed OIDC configuration.
- GitHub Actions installs dependencies, runs `npm test` and `npm run build` in apps/web.
- `/api/health` must return 200 without exposing environment secrets.
- `/api/health/ready` must return 200 only when DATABASE_URL connects, expected runtime role matches APP_ENV and PostgreSQL major is 18; otherwise 503.
- Sandbox Preview must report database connected and role scope verified; Production readiness is checked only on the Production target after merge.
