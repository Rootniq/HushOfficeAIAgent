# Repository and Release Governance

## Current repository state

- Private repository: Rootniq/HushOfficeAIAgent.
- Default branch: main.
- GitHub account plan: Free.
- Repository permissions: admin access confirmed for the connected GitHub integration.
- Merge methods currently allowed: merge commit, rebase and squash.
- Auto-merge disabled; update-branch disabled.
- No active Pull Requests at the start of HO-REPO-01.

## Branch protection limitation

The GitHub REST API returns HTTP 403 for both main branch protection and repository rulesets. The rulesets response explicitly states: "Upgrade to GitHub Pro or make this repository public to enable this feature." The branch-protection endpoint returns "Resource not accessible by integration."

Therefore mandatory PR review, required status checks, restricted pushes and force-push denial cannot be confirmed or enforced through the current private-repository plan/connection. Do not claim branch protection is active.

**Recommended durable fix:** upgrade the private repository owner to GitHub Pro, then configure a main ruleset requiring pull requests, one approval, the HushOffice validation workflow, conversation resolution, no force pushes and no branch deletion. Making this enterprise product repository public is not recommended as a workaround.

## Compensating controls implemented

- CODEOWNERS assigns all files to @Rootniq.
- Pull request template requires chapter ID, scope, Preview URL, validation evidence and GO/NO-GO.
- Governance validator rejects PRs without HO- chapter title, ho- branch prefix, required sections and final Preview URL.
- Issue templates capture reproducible defects and feature acceptance criteria.
- CI runs static documentation/preview validation, unit tests, Next.js build and Playwright E2E.
- PR CI waits for Vercel Preview success and runs E2E against the live Sandbox Preview.
- Main CI waits for Vercel Production success and runs read-only E2E smoke tests against Production.
- Operational merge process uses squash merge only, one chapter/one PR/one final Preview.

These controls provide process validation but are not a substitute for server-enforced branch protection.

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
