# HushOffice AI Visual Studio

HushOffice AI Visual Studio is an independent product initiative for guided acoustic-pod product discovery, deterministic configuration, 3D assembly, visualization, quality assurance and consultant handoff.

**Current delivery status:** architecture baseline in progress. This repository does not yet contain a production application.

## Product scope

The product contains two coordinated but independently scoped experiences:

1. **Sales & Product Studio:** multilingual kiosk and consultant workflow for qualifying customer requirements, matching catalog products through deterministic rules, capturing optional leads and exporting a session summary.
2. **Enterprise 3D Copilot:** product-aware 3D configuration and visualization workflow using approved geometry, materials, accessories and controlled rendering.

They may share domain contracts, identity, persistence and audit services. Their UI flows and rendering responsibilities remain separate.

## Core principles

- Product catalog and manufacturer rules are authoritative. An LLM may interpret language but cannot invent product facts or approve compatibility.
- Approved geometry is protected from generative image modification.
- Every model, material and reference image has provenance, version and rights metadata.
- Demo data is always visibly marked as demo and cannot be represented as a certified product fact.
- Human approval is required for REVIEW outcomes and final release of controlled artifacts.
- HushOffice remains independent from Nexora and YourSauna. No runtime dependency or unapproved code transfer is permitted.

## Current repository state

- GitHub repository: private, default branch \`main\`.
- Bootstrap commit: \`2f58a258438410f31991cb80daded91bf4bf163ac57e22be4f2b854d1a2e716b\`.
- Active architecture branch: \`ho-arch-01/architecture-baseline\`.
- The bootstrap commit contains only this repository initialization note. The architecture baseline is being delivered as a single chapter commit and pull request.
- No production Vercel project, HushOffice Neon project or HushOffice ElevenLabs agent was found in the 12 December 2026 read-only audit.

## Documentation map

| Document | Purpose |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | System boundaries, modules, data and runtime flows |
| [ROADMAP.md](ROADMAP.md) | Chapter sequence and delivery status |
| [CHANGELOG.md](CHANGELOG.md) | Version and chapter history |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Environment and deployment model |
| [API.md](API.md) | Proposed service contracts |
| [DATABASE.md](DATABASE.md) | Proposed relational model |
| [SECURITY.md](SECURITY.md) | Security, privacy and governance controls |
| [TESTING.md](TESTING.md) | Test strategy and acceptance evidence |
| [USER_GUIDE.md](USER_GUIDE.md) | Visitor and consultant workflows |
| [ADMIN_GUIDE.md](ADMIN_GUIDE.md) | Administrative workflows |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Git, review and chapter workflow |
| [LICENSE.md](LICENSE.md) | Current licensing notice |
| [TODO.md](TODO.md) | Backlog and blockers |
| [DECISIONS.md](DECISIONS.md) | Architecture decision record |
| [KNOWN_ISSUES.md](KNOWN_ISSUES.md) | Known limitations and remediation |
| [preview/HO-ARCH-01-architecture-preview.html](preview/HO-ARCH-01-architecture-preview.html) | Standalone visual architecture preview |

## Source basis and status notation

The initial baseline uses the supplied HO-P0 audit, Sales & Product Studio MVP 1.0 PRD, two supplied HTML prototypes and the supplied AI solution brief. Statements about current external infrastructure are based on the read-only connector audit dated 12 December 2026.

- **Source requirement:** explicitly present in supplied product material.
- **Approved governance:** covered by the accepted HO-GOV-001 delivery standard.
- **Proposed:** architecture recommendation requiring validation before implementation.
- **Blocked:** cannot be validated or completed with current evidence.

## Getting started

This chapter is documentation-only. There is no application runtime to install yet.

1. Read [ARCHITECTURE.md](ARCHITECTURE.md).
2. Review open decisions in [DECISIONS.md](DECISIONS.md).
3. Review blockers in [KNOWN_ISSUES.md](KNOWN_ISSUES.md).
4. Use the standalone HTML preview for a visual overview. It does not require the application runtime or external libraries.

## Product disclaimer

The supplied HTML prototypes are demonstrations, not production systems. Their sample catalog records are demo records. UI badges and prototype QA labels are not evidence of validated manufacturer geometry, compatibility or render quality.

## HO-ARCH-01-R1: Hushfree M baseline

First reference product: Hushfree M. Official product facts, source limits and finish families: PRODUCT_PROFILE_HUSHFREE_M.md. Target journey: CONFIGURATOR_WORKFLOW.md. Source inventory and SHA-256: ASSET_REGISTER.md.

Official page: https://hushoffice.com/pl/produkty/hushfree-m/ . Configurator reference: https://box.pcon-solutions.com/ . pCon is treated as an observed manual workflow only. No public API, automated export, account entitlement or redistribution rights have been verified.

## Local validation

Run `python3 scripts/validate_preview.py` to validate the standalone preview and required documentation files. The deployable static entry point is `preview/index.html`.

## Environment baseline

The dedicated Neon project, Production/Sandbox branches, branch-specific runtime roles and Vercel environment variable scopes are recorded in [ENVIRONMENT_REGISTRY.md](ENVIRONMENT_REGISTRY.md). Secret values remain in Vercel and are not stored in Git. The database is provisioned but the application schema is not yet migrated.

## Database foundation

HO-DB-01 adds the versioned domain schema, tenant-scoped persistence, row-level security and environment-specific grants. See `database/migrations/0001_initial_domain_schema.sql`, `database/grants/` and `database/seeds/`. The schema is applied to both Neon branches; no customer or tenant records are seeded.

## Security foundation

HO-SEC-01 adds server-managed auth sessions, tenant invitations, role-gated invitation policies and the OIDC security contract. See AUTHENTICATION.md. Provider credentials remain unconfigured; the existing demo role selector is not a production identity mechanism.

## Application runtime baseline

The web runtime now lives in `apps/web`, using Next.js 16.4, React 19.3 and Node.js 22. Vercel root directory is moved to `apps/web`. The first runtime exposes liveness and read-only database readiness endpoints; it does not expose customer data or staff login. Run `npm install`, `npm test`, `npm run build` and `npm run dev` from `apps/web`.
