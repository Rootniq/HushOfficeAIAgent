# Contributing

## 1. Repository principles

- Keep HushOffice independent from Nexora and YourSauna.
- Do not copy repositories or unreviewed code.
- Prefer documented contracts and small domain-focused modules.
- Keep product facts and compatibility deterministic.
- Do not commit secrets, customer data or unlicensed assets.
- Update documentation with every behavior or architecture change.

## 2. Chapter workflow

1. Confirm the current roadmap and chapter.
2. Perform a read-only audit of GitHub, Vercel, Neon, integrations, documentation and prior work.
3. Present the audit and chapter scope for approval.
4. Work on one chapter branch.
5. Complete local changes and tests before pushing.
6. Push the completed chapter and open one PR.
7. Generate one final Vercel Preview for the chapter where infrastructure exists.
8. Run validation and Sandbox UAT.
9. Update the changelog, roadmap, tests and known issues.
10. Record Merge readiness and GO / NO-GO.
11. Merge only after explicit approval where required.

## 3. Branch and commit conventions

- Default branch: \`main\`.
- Chapter branch format: \`<chapter>/<short-scope>\`.
- Example: \`ho-arch-01/architecture-baseline\`.
- Use clear imperative commit messages.
- Squash merge is the preferred merge strategy under HO-GOV-001.
- Do not force-push shared branches.
- Do not create parallel chapter branches without approval.

## 4. Pull request requirements

Every PR must include:

- chapter ID and scope;
- source requirements and acceptance criteria;
- summary of files changed;
- test evidence;
- security and data impact;
- Preview URL or explicit Preview blocker;
- standalone HTML Preview where UI / workflow / documentation is affected;
- updated documentation;
- rollback / recovery note;
- merge readiness and GO / NO-GO.

## 5. Code quality

The implementation baseline must include formatter, linter, type checker, automated tests, dependency scanning and secret scanning. Exact tool versions will be selected in the application foundation chapter.

## 6. Assets and licensing

Do not add product models, textures, photos, fonts or brand assets without source and rights metadata. Preserve license notices. Generated content must not be presented as official product geometry without verification.

## HO-REPO-01 repository governance

- Use branch format ho-<chapter-id>/<short-description>.
- Never work directly on main. Complete the chapter before creating/updating its PR.
- One chapter = one PR = one final Vercel Preview = one validation cycle.
- PR title must start with HO-. PR body must include Chapter, Scope, Preview URL, Validation and Merge decision.
- Add the final Vercel Preview URL to the PR body after deployment is READY. CI uses it to run live Sandbox E2E.
- Squash merge only. Do not use merge commits or rebase merges.
- CODEOWNERS and PR templates are present. Repository visibility is Public. The rulesets endpoint currently returns an empty list and the connected integration cannot read branch protection (403); verify and configure a main ruleset in GitHub Settings. See GOVERNANCE.md.
- After main merge, CI waits for the Production deployment and runs read-only Production E2E smoke tests.


## Public repository handling

Do not commit manufacturer CAD/3D originals, customer records, credentials, private commercial documents or assets whose redistribution rights are not explicitly cleared. Store originals in a controlled asset store; keep only approved manifests, hashes and non-sensitive metadata in Git.

## HO-3D-01 frontend conventions

- Keep Three.js scene modules client-only and dynamically imported from the App Router.
- Use React Three Fiber 9 with React 19; do not install the R3F v10 prerelease for this runtime.
- Use GSAP only for scoped timeline choreography and Motion for React for component/state transitions. Do not animate the same DOM property from both libraries.
- Keep procedural geometry explicitly illustrative and protect manufacturer-defined interfaces.
- Keep viewport and material controls ephemeral until a separately approved persistence chapter.
- Maintain reduced-motion support, keyboard labels and responsive browser tests.


## HO-ASSET-REGISTRY-02 conventions

- Extend the existing WorkspaceKiosk consultant workflow; preserve Inbox and session detail views when adding Kanban capabilities.
- Keep the personal PoC browser-local and synthetic. No authentication bypass, customer API, Neon write or Production migration.
- Keep asset binaries outside the public repository. Commit only non-sensitive metadata, hashes and source manifest records. Rights confirmation and technical geometry validation are separate states.
- New standalone previews and public manifests must be included in both the GitHub Actions source-hydration list and `APP_REQUIRED_FILES`.
- Add E2E coverage for status transition, persistence after reload and the self-contained preview.
