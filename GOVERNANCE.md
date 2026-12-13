# Repository and Release Governance

## Current repository state

- Public repository: Rootniq/HushOfficeAIAgent (visibility changed by repository owner on 2026-12-13).
- Default branch: main.
- GitHub account plan: Free.
- Repository permissions: admin access confirmed for the connected GitHub integration.
- Merge methods currently allowed: merge commit, rebase and squash.
- Auto-merge disabled; update-branch disabled.
- No active Pull Requests at the start of HO-REPO-01.

## Branch protection status

The repository rulesets endpoint returned an empty list after the visibility change. The main branch protection read still returns HTTP 403, "Resource not accessible by integration", so branch protection cannot be confirmed through the connected integration. Public-repository governance features are available under GitHub Free, but no ruleset is currently present.

Therefore mandatory PR review, required status checks, restricted pushes and force-push denial cannot be confirmed or enforced through the current private-repository plan/connection. Do not claim branch protection is active.

**Recommended durable fix:** configure a main branch ruleset through GitHub UI, requiring pull requests, one approval, the HushOffice validation workflow, conversation resolution, no force pushes and no branch deletion. The API connection cannot currently verify or administer branch protection.

## Compensating controls implemented

- CODEOWNERS assigns all files to @Rootniq.
- Pull request template requires chapter ID, scope, Preview URL, validation evidence and GO/NO-GO.
- Governance validator rejects PRs without HO- chapter title, ho- branch prefix, required sections and final Preview URL.
- Issue templates capture reproducible defects and feature acceptance criteria.
- CI runs static documentation/preview validation, unit tests, Next.js build and Playwright E2E.
- PR CI waits for Vercel Preview success and runs E2E against the live Sandbox Preview.
- Main CI waits for Vercel Production success and runs read-only E2E smoke tests against Production.
- Operational merge process uses squash merge only, one chapter/one PR/one final Preview.

These controls provide process validation but are not a substitute for server-enforced branch protection. The public-repository visibility change does not itself enable a ruleset.

## Branch lifecycle

- main is the only release branch.
- Chapter branches use ho-<chapter-id>/<short-description>.
- Never push partial work to main.
- Every chapter has one PR and one final Preview.
- Merge only after CI, Vercel Preview, Sandbox UAT, database invariants where applicable, documentation and rollback review pass.
- Squash merge; delete the chapter branch after merge when repository controls allow.
- Do not merge stale/diverged branches. The old ho-env-01/environment-baseline branch is superseded by current main and must not be used.

## Merge checklist

1. PR title begins with HO- and branch begins ho-.
2. PR body includes Preview URL and all required sections.
3. GitHub Actions PASS.
4. Vercel Preview READY.
5. Live Sandbox Preview E2E PASS.
6. Database invariants and tenant isolation PASS when relevant.
7. Documentation current and internally consistent.
8. GO decision recorded; merge by squash only.
9. Production deployment READY and read-only Production smoke test PASS.


## Visibility change record, 2026-12-13

The repository owner changed `Rootniq/HushOfficeAIAgent` from Private to Public to simplify collaboration. This is an explicit product-owner decision. No HushOffice CAD/GLB source assets or manufacturer files are to be committed to the public repository by default. Keep only code, documentation, non-sensitive manifests and approved derived assets. The connected integration can read the rulesets collection (currently empty) but cannot read branch protection details (403); manual verification in GitHub Settings remains outstanding.
