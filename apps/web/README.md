# HushOffice AI Web Runtime

Next.js App Router foundation for the HushOffice AI Visual Studio.

## Requirements
- Node.js 22
- npm
- Vercel environment variables from the root ENVIRONMENT_REGISTRY.md

## Local development
1. Copy .env.example to .env.local.
2. Replace DATABASE_URL with the dedicated Neon Sandbox connection string.
3. Set APP_ENV=sandbox.
4. Run npm install.
5. Run npm test.
6. Run npm run dev.

## Runtime endpoints
- GET /api/health: liveness, safe environment label and auth configuration state.
- GET /api/health/ready: read-only Neon connectivity and expected runtime-role check.

The readiness endpoint never returns database host, username, password, SQL error or connection string. It returns HTTP 503 when configuration is missing, the role does not match the environment, or PostgreSQL major version is not 18.

OIDC login remains disabled until provider configuration and server-side session integration are completed. Do not use the prototype role picker as production authentication.

## Automated tests
- Unit tests: npm test
- Browser E2E: npm run test:e2e (Playwright Chromium)
- Production build: npm run build

CI builds with APP_ENV=sandbox and no DATABASE_URL to verify fail-closed readiness. The read-only database invariant query is in database/tests/schema-invariants.sql and is executed against both Neon branches during the database validation stage.


## Visual identity
The application uses HushOffice 2026 official screen colors: Dark Blue `#0F3C64` and Dark Red `#643137`. Global CSS variables are the shared theme source. Feature CSS modules and standalone previews should use the same palette. Keep product finish colors separate from interface tokens.
