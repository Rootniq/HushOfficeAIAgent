# API Contract Baseline

**Status:** proposed contracts, not implemented endpoints.  
**Transport:** HTTPS JSON API is proposed. Exact framework and versioning policy are open.

## 1. Contract principles

- All mutating endpoints require authenticated, authorized server-side identity except public kiosk session creation.
- Validate payloads at the boundary.
- Use stable IDs and explicit schema versions.
- Return structured error codes, not provider stack traces.
- Do not expose provider keys, database URLs or internal worker credentials.
- Idempotency keys are required for render submission and other retryable operations.
- AI output is untrusted input and must pass schema validation and deterministic rules.

## 2. Proposed endpoint inventory

| Method | Path | Purpose |
|---|---|---|
| POST | \`/api/v1/sessions\` | Create visitor session |
| GET | \`/api/v1/sessions/{sessionId}\` | Retrieve session state |
| PATCH | \`/api/v1/sessions/{sessionId}/requirements\` | Update normalized requirements |
| POST | \`/api/v1/sessions/{sessionId}/evaluate\` | Evaluate catalog match using RulesEngine |
| POST | \`/api/v1/sessions/{sessionId}/handoff\` | Create consultant handoff with consent evidence |
| GET | \`/api/v1/catalog/products\` | List published products |
| GET | \`/api/v1/catalog/products/{productId}\` | Retrieve product and variants |
| POST | \`/api/v1/configurations/validate\` | Validate a proposed configuration |
| POST | \`/api/v1/render-jobs\` | Submit a render request |
| GET | \`/api/v1/render-jobs/{jobId}\` | Retrieve job state |
| POST | \`/api/v1/render-jobs/{jobId}/cancel\` | Cancel a queued or running job |
| GET | \`/api/v1/assets/{assetId}/versions\` | List asset versions |
| POST | \`/api/v1/qa-reports\` | Submit QA evidence from trusted worker |
| POST | \`/api/v1/approvals\` | Record human approval decision |
| GET | \`/api/v1/consultant/sessions\` | List authorized consultant sessions |
| POST | \`/api/v1/consultant/sessions/{sessionId}/takeover\` | Assign session to consultant |
| POST | \`/api/v1/consultant/sessions/{sessionId}/notes\` | Add consultant note |

## 3. Example configuration evaluation

Request:

\`\`\`json
{
  "schemaVersion": "1.0",
  "productId": "product-id",
  "variantId": "variant-id",
  "requirements": {
    "useCase": "meetings",
    "usersCount": 2,
    "equipmentCodes": ["monitor_mount"],
    "customEquipment": []
  }
}
\`\`\`

Response:

\`\`\`json
{
  "status": "MATCH",
  "handoffRequired": false,
  "matchedProductId": "product-id",
  "reasons": ["CAPACITY_MATCH", "USE_CASE_MATCH"],
  "ruleSetVersion": "ruleset-version"
}
\`\`\`

Supported non-success statuses must include at least \`INSUFFICIENT_DATA\`, \`NO_CATALOG_MATCH\`, \`INCOMPATIBLE_EQUIPMENT\` and \`REVIEW_REQUIRED\`. The exact response schema must be versioned before implementation.

## 4. Render job lifecycle

\`QUEUED -> VALIDATING -> ASSEMBLING -> RENDERING -> QA_PENDING -> REVIEW_REQUIRED | APPROVED | REJECTED | FAILED | CANCELLED\`

Only trusted server-side services may move a job into final QA or approval states. Browser clients cannot self-assert QA PASS.

## 5. Error envelope

\`\`\`json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The configuration requires review.",
    "correlationId": "opaque-correlation-id",
    "details": []
  }
}
\`\`\`

Do not include stack traces, SQL, secrets, internal URLs or raw provider errors in public responses.

## 6. Authentication and authorization

- Public kiosk routes are limited to session creation and the session's permitted operations.
- Consultant routes require CONSULTANT or ADMIN.
- Catalog, rules, asset approval and environment configuration writes require ADMIN or a narrower explicitly granted permission.
- Worker-to-API calls use service identity and least privilege.
- Every administrative mutation emits an audit event.

## 7. External adapters

AI, speech, identity, storage and rendering integrations must be isolated behind server-side adapters. Provider-specific request/response types must not leak into the core domain contracts.

## 8. HO-ARCH-01-R1: configurator contracts

Proposed only, not deployed:

| Method | Path | Purpose |
|---|---|---|
| GET | /api/v1/catalog/products/{productId}/configuration-schema | Versioned options and constraints |
| GET | /api/v1/catalog/products/{productId}/assets | Approved geometry/material references |
| POST | /api/v1/configurations/{id}/proposals | Interpret user design intent |
| POST | /api/v1/configurations/{id}/validate | Validate options and component operations |
| POST | /api/v1/configurations/{id}/scenes | Create immutable scene spec |
| POST | /api/v1/assets/import-jobs | Quarantine and inspect authorized CAD/interchange file |
| GET | /api/v1/assets/import-jobs/{jobId} | Import validation status |
| POST | /api/v1/projects/{id}/approval-events | Record human approval/rejection |

AI proposal payload contains schema version, product ID/revision, configuration ID, locale, user intent and allowed operation classes. Response contains proposal ID, status, operations, assumptions, required rule checks and explanation. AI output is untrusted. Server schema validation and deterministic product rules run before scene assembly. APPROVED is not an AI response status. No undocumented pCon endpoints or unauthorized browser automation.

## 9. HO-SEC-01 authentication and invitation contracts

Proposed contracts only; runtime handlers are not implemented until HO-BASE-01.

| Method | Path | Purpose |
|---|---|---|
| GET | /api/v1/auth/login | Start OIDC Authorization Code + PKCE; issue state/nonce |
| GET | /api/v1/auth/callback | Validate state, nonce, issuer, audience and token signature; establish server session |
| GET | /api/v1/auth/session | Return safe current-user and tenant-membership projection, never provider tokens |
| POST | /api/v1/auth/logout | Revoke current auth session and clear cookie |
| GET | /api/v1/tenants | List only active memberships for authenticated user |
| POST | /api/v1/tenants/{tenantId}/invitations | Create tenant invitation after tenant-admin/platform-admin authorization |
| POST | /api/v1/invitations/accept | Accept one-time invitation after OIDC identity/email verification |

All endpoints require server-side auth and RBAC. State-changing endpoints require CSRF and same-origin checks. Login and invitation endpoints are rate-limited. Responses must not expose raw tokens, token hashes, provider credentials or DB connection details.

## 10. HO-BASE-01 runtime endpoints

| Method | Path | Purpose | Data exposure |
|---|---|---|---|
| GET | /api/health | Liveness and safe environment/auth status | No secrets or DB details |
| GET | /api/health/ready | Read-only database readiness and role-scope verification | Status, environment, role verified/mismatch and PostgreSQL major only |

Both endpoints are dynamic and set Cache-Control: no-store. The readiness route uses the server-side Neon HTTP driver. It does not expose raw query errors or connection details. Customer, session, lead, product-write and auth endpoints are not implemented yet.
