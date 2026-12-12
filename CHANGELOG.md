# Changelog

All notable project changes are recorded here. Dates use ISO 8601.

## Unreleased

### HO-ARCH-01 (in progress)
- Added architecture baseline for Sales & Product Studio and Enterprise 3D Copilot.
- Defined service boundaries, data ownership, workflow, asset provenance and quality gates.
- Added proposed domain model and API contracts.
- Added deployment, security, test and user documentation.
- Added standalone architecture preview.
- No application runtime, external infrastructure or production integration has been implemented.

## 2026-12-12

### Repository bootstrap
- Initialized the private GitHub repository with a minimal README.
- Created the dedicated branch \`ho-arch-01/architecture-baseline\`.
- No application code or infrastructure resources were changed by the bootstrap.

## Unreleased / HO-ARCH-01-R1

- Added Hushfree M product baseline and target configurator workflow.
- Documented pCon.box manual workflow observations without assuming API access.
- Added CAD import, product geometry registry, interior configuration, AI design proposal, protected geometry and approval boundaries.
- Added supplied archive inventory with SHA-256 checksums.
- Updated standalone architecture/configurator HTML preview.
- No runtime application, provider integration, database or deployment was created.

## Unreleased / HO-ENV-01

- Provisioned dedicated Neon project `hushoffice-ai-platform` in `aws-eu-central-1` on PostgreSQL 18.
- Created separate `production` and `sandbox` branches and distinct least-privilege runtime roles.
- Configured Vercel `DATABASE_URL` as separate sensitive values for Production and Preview/Development, plus scoped `APP_ENV` markers.
- Added canonical environment registry and standalone environment dashboard.
- Verified both branch connections and runtime role identities.
