# Security and Privacy Baseline

**Status:** baseline controls proposed under HO-GOV-001. This document is not a security certification.

## 1. Security objectives

Protect customer and business data, prevent unapproved product claims, protect manufacturer IP, isolate environments and maintain traceability for catalog, asset, render and approval changes.

## 2. Identity and access

- Enforce server-side authorization on every protected operation.
- Use least privilege and role-based permissions.
- Initial roles: VISITOR, CONSULTANT, ADMIN, SERVICE_WORKER.
- Do not treat a client-side role selector as authentication. The supplied MVP prototype uses a demonstrative role selection and explicitly excludes corporate SSO.
- Enterprise identity integration, potentially Microsoft Entra ID, remains a decision for a later chapter.
- Require stronger authentication for administrative and Production access when identity provider is selected.

## 3. Secrets and environment separation

- Keep credentials in the hosting provider's secret store.
- Maintain one canonical environment variable registry, without secret values.
- Use distinct Sandbox and Production values.
- Never commit keys, tokens, database URLs or certificates.
- Never expose server credentials through browser bundles, HTML prototypes or client-visible API responses.
- Rotate credentials after suspected exposure and audit dependent integrations.

## 4. AI safety boundary

- Treat user input and model output as untrusted.
- Require schema-constrained parsing and validation.
- AI may interpret language and propose structured requirements.
- Only deterministic catalog and compatibility rules may produce a product match.
- AI cannot directly write approved catalog records, geometry, dimensions, compatibility rules or QA status.
- Provider failure must lead to a safe local fallback or explicit handoff, not invented product data.
- Send only the minimum necessary personal data to external providers.

## 5. Product geometry and intellectual property

- Use only assets with documented source, license and approval status.
- Protect geometry, dimensions, door construction, glazing layout, technical component placement and distinctive product details.
- A generated image cannot be used as evidence of manufacturer geometry.
- Clearly label project proxies and demo models.
- Maintain checksums and immutable asset versions.
- Verify licenses for libraries, fonts, textures, models and generated outputs before commercial use.

## 6. Privacy

- Ask for explicit microphone consent before starting voice capture.
- The PRD specifies no default storage of raw audio.
- Separate consent for voice use from consent to be contacted.
- Do not require personal data to start a kiosk session.
- Define retention periods before production use.
- Restrict transcript and lead access to authorized roles.
- Avoid putting personal data in application logs and telemetry.

## 7. Application security controls

- Validate and normalize all input.
- Apply output encoding and content security controls.
- Use CSRF protection where cookie-based authentication is used.
- Apply rate limits to public session and render endpoints.
- Use signed, expiring object links where needed.
- Restrict upload types, size and parsing resources.
- Scan or validate uploaded assets before processing.
- Use correlation IDs and redact secrets / personal data from logs.
- Protect worker endpoints with service authentication.

## 8. Audit events

Record at minimum: catalog changes, rule changes, asset upload / approval, environment configuration changes, render release, QA decisions, human approvals, consultant takeover and administrative exports.

## 9. Security validation

Security tests must cover authorization boundaries, tenant/environment isolation, secret leakage, injection, unsafe uploads, consent handling, data retention and worker/API trust boundaries.

## 10. Open items

Threat model, retention schedule, identity provider, hosting controls, incident response contacts and formal legal/IP review must be completed before Production.

## 8. HO-ARCH-01-R1: CAD and AI security

Treat DWG, GLB, FBX, USDZ, 3DS and PBOX as untrusted input. Quarantine before parsing; enforce size/type/decompression limits; scan for malware; use isolated conversion workers with no unnecessary network. Never execute embedded scripts, macros, external references or linked resources. Record uploader, source, timestamp, original name, SHA-256, parser/converter version, rights evidence and validation report. Use least privilege and short-lived signed URLs. Do not automate pCon or use credentials without explicit authorization and terms review. AI cannot alter protected geometry, approved catalogue, compatibility rules, pricing or rights. Validate AI output against a versioned schema and deterministic rules. Unknown rights block publication or external sharing.

## 9. HO-ENV-01 environment security

- Secrets are stored only as sensitive Vercel environment variables; Git stores names and scopes, not values.
- `DATABASE_URL` has disjoint values and scopes: Production branch for Production; Sandbox branch for Preview and Development.
- Runtime roles are distinct per branch and have read/write scope to the application database and public schema. `hushoffice_owner` is reserved for controlled migrations/admin operations.
- Do not use owner credentials in application runtime, logs, local `.env.example`, screenshots or support tickets.
- Do not expose server-side variables with `NEXT_PUBLIC_` prefixes.
- Rotate the relevant branch role password at Neon and update only the corresponding Vercel scope.
- Database tables do not exist yet; RLS and tenant isolation are mandatory before storing customer/session data.
- Static Preview is publicly reviewable and contains no secrets or customer data. It does not read the configured database.

## 10. HO-DB-01 tenant and database controls

- Tenant-scoped tables have RLS enabled and FORCE RLS applied.
- Tenant policies compare `tenant_id` with transaction-local `app.tenant_id`; `app_users` uses `app.user_id` for self-scope.
- Composite foreign keys enforce tenant consistency across memberships, sessions, messages, configurations, render jobs and related child records.
- Runtime roles are branch-specific. Catalog tables are SELECT-only; tenant operational tables are DML; audit logs are insert/select only; migration and integration/environment configuration tables are denied.
- Default privileges for future tables and sequences are revoked for runtime roles. Each migration must explicitly grant only required access.
- RLS context values are trusted server context, not browser claims. API authentication and tenant membership checks must precede `SET LOCAL app.tenant_id` and `SET LOCAL app.user_id`.
- The database runtime roles do not own tables and do not bypass RLS. Owner role is reserved for migrations.
