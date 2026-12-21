# API Reference

## Runtime endpoints

| Method | Path | State | Purpose |
|---|---|---|---|
| GET | /api/health | Implemented | Liveness and safe environment/authentication state |
| GET | /api/health/ready | Implemented | Read-only Neon connection, expected runtime role and PostgreSQL major check |

Both endpoints are dynamic and return Cache-Control: no-store. They do not expose connection strings, database host/name, role name, passwords or raw SQL errors.

## Authentication endpoints

| Method | Path | State | Purpose |
|---|---|---|---|
| GET | /api/v1/auth/login | Implemented, fail-closed | Start OIDC Authorization Code + PKCE |
| GET | /api/v1/auth/callback | Implemented, fail-closed | Validate state, nonce, issuer, audience and signature |
| GET | /api/v1/auth/session | Implemented | Return safe current-user and tenant-membership projection |
| POST | /api/v1/auth/logout | Implemented | Revoke session and clear cookie |
| GET | /api/v1/tenants | Proposed | List active memberships for authenticated user |
| POST | /api/v1/tenants/{tenantId}/invitations | Proposed | Create invitation after tenant-admin authorization |
| POST | /api/v1/invitations/accept | Proposed | Accept one-time invitation after identity/email verification |

## Planned product endpoints

Product catalogue, configuration schema, design proposals, validation, scene creation, CAD import, render jobs, QA reports and approval events are described in ARCHITECTURE.md and DATABASE.md. They are contracts only; no customer-facing handlers are deployed.

## Security requirements

- Authenticate and authorize server-side.
- Apply CSRF and same-origin checks to cookie-authenticated state-changing requests.
- Verify tenant membership and role before setting transaction-local app.user_id and app.tenant_id.
- Use deterministic product rules after AI proposal generation.
- Never expose raw tokens, token hashes, provider credentials or DB connection details.

## HO-BASE-02 presentation routes

| Method | Path | State | Purpose |
|---|---|---|---|
| GET | /kiosk | Implemented, demo-only | Client-side requirements capture and local handoff preview |
| GET | /workspace | Conditional | Demo when OIDC is absent; authenticated gate when full OIDC configuration is enabled |
| GET | /ho-base-02-preview.html | Implemented | Standalone UI/UX preview |

These are page routes, not data APIs. The kiosk remains demo-only. The workspace queue remains synthetic even after OIDC login; real tenant session metadata is exposed only through the read-only authenticated API route.


## HO-SEC-02 authentication runtime

| Method | Path | State | Purpose |
|---|---|---|---|
| GET | `/api/v1/auth/login` | Implemented, fail-closed | Starts OIDC Authorization Code + PKCE when provider configuration is complete; otherwise returns 503. |
| GET | `/api/v1/auth/callback` | Implemented, fail-closed | Validates state, nonce, issuer, audience, JWKS signature and identity mapping; creates an opaque session. |
| GET | `/api/v1/auth/session` | Implemented | Returns a safe user, membership and active-tenant projection. |
| POST | `/api/v1/auth/logout` | Implemented | Requires same-origin and CSRF token, revokes the session and clears cookies. |
| POST | `/api/v1/tenants/active` | Implemented | Verifies active membership, rotates the session and selects tenant context. |
| GET | `/api/v1/tenants/{tenantId}/sessions` | Implemented, read-only | Demonstrates transaction-local tenant context and RLS-protected session listing. |

The login and callback endpoints remain disabled until `OIDC_ISSUER_URL`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_REDIRECT_URI` and a strong `AUTH_SESSION_SECRET` are configured. `OIDC_CLIENT_AUTH_METHOD` supports `client_secret_basic` and `client_secret_post`. The tenant sessions endpoint returns only non-sensitive session metadata and requires an authenticated active membership plus an allowed role.


## HO-PROD-01 catalogue endpoints

| Method | Path | State | Purpose |
|---|---|---|---|
| GET | `/api/v1/catalogue/products` | Implemented, read-only | List source-backed manufacturer product records |
| GET | `/api/v1/catalogue/products/{modelCode}` | Implemented, read-only | Return product and its current revision details |
| GET | `/api/v1/admin/catalogue/imports` | Implemented, admin-only | List import batches |
| POST | `/api/v1/admin/catalogue/imports` | Implemented, admin-only | Validate and stage a JSON import batch |
| POST | `/api/v1/admin/catalogue/imports/{batchId}/review` | Implemented, admin-only | Approve into the internal draft catalogue, reject or request changes |
| GET | `/api/v1/admin/catalogue/assets` | Implemented, admin-only | List quarantined asset intake metadata |
| POST | `/api/v1/admin/catalogue/assets/{assetId}/review` | Implemented, admin-only | Validate metadata, reject, or approve only after storage and rights evidence |

Write endpoints require an authenticated active `platform_admin` membership, same-origin request and CSRF token. They call restricted Sandbox-only SECURITY DEFINER functions. OIDC remains disabled until provider configuration and Sandbox UAT are complete. Import approval creates or updates an internal draft product and pending revision; it does not certify manufacturer geometry or publish the product. Asset approval requires a stored object, evidence of rights and a non-empty permitted-use list. No binary upload adapter is provisioned in HO-PROD-01.


## HO-AI-01 design proposal APIs

- `POST /api/v1/design/proposals`: authenticated tenant proposal generation. Requires CSRF, tenant context and one of tenant_admin, platform_admin, consultant or sales_consultant. Requires configured OpenAI provider and product revision. Rate limit: 15 requests per user per hour. Returns a structured proposal and Rules Engine validation.
- `GET /api/v1/design/proposals`: authenticated review queue, limited to tenant_admin, platform_admin, consultant or quality_reviewer. Returns up to 50 tenant-scoped proposals and latest approval decision metadata.
- `POST /api/v1/design/proposals/{proposalId}/decision`: CSRF-protected human decision. Requires tenant_admin, platform_admin, consultant or quality_reviewer. Decisions: approved, rejected, changes_requested. Approval returns conflict unless stored validation and proposal status are both PASS/validated.
- `POST /api/v1/design/proposals/simulate`: deterministic, read-only Sandbox-only demonstration. Returns 404 outside Sandbox and never persists data.

The provider uses the OpenAI Responses API with strict JSON Schema structured output. Errors are normalized; provider secrets, raw SQL errors and raw prompts are not returned. Live generation and approval require OIDC and tenant provisioning. See the official Responses API documentation for provider request semantics.

## HO-3D-01 integration

No new API endpoints are introduced. The Studio can submit a user-authored request to the existing POST /api/v1/design/proposals/simulate Sandbox-only endpoint. This path is deterministic, read-only and non-persistent. It does not call an AI provider, create a proposal record or approve a configuration. Live generation and human decisions remain in the existing AI Design Agent endpoints and require the established authentication, tenant, CSRF and role controls.


## HO-RESTORE-01 voice interaction

The `/voice` client route calls the existing `POST /api/v1/design/proposals/simulate` endpoint with `{ prompt, locale }`. It does not introduce a new API route or persistence contract. The endpoint remains Sandbox-only and its validation result does not constitute approval. Browser microphone recognition and speech synthesis are local browser capabilities; audio is not uploaded by this feature.


## HO-VOICE-02

No HTTP API is added. Microphone analysis is local to the browser through `getUserMedia`, `AudioContext` and `AnalyserNode`. Speech recognition and optional speech synthesis use browser APIs. Only a user-submitted text prompt reaches the existing Sandbox-only `POST /api/v1/design/proposals/simulate` endpoint. Raw audio is not sent to the server.


## HO-ASSET-REGISTRY-02

No HTTP endpoint is added. The personal workspace and standalone HTML Preview persist synthetic status and note changes in browser localStorage. The standalone Preview supports JSON import/export and does not fetch remote APIs. Existing `/api/v1/admin/catalogue/assets` and its review endpoint are unchanged and remain authenticated, platform_admin-only and CSRF-protected; client-confirmed authorization in the asset manifest does not bypass the existing server-side storage/approval requirements.
