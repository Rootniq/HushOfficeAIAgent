# Database verification scripts

Run `schema-invariants.sql` as `hushoffice_owner` against both Sandbox and Production branches. It contains baseline assertions and is safe when Sandbox-only catalogue tables are absent from Production.

Run `schema-invariants-sandbox.sql` as `hushoffice_owner` against Neon Sandbox only. It checks HO-PROD-01 migration history, catalogue seed counts, asset quarantine, RLS and function grants. Never run this Sandbox-only script against Production.

Expected HO-PROD-01 state:
- Sandbox: 42 public tables, 23 FORCE-RLS tables, migrations 0001/0002/0003/0004 recorded.
- Production: 38 public tables, 20 FORCE-RLS tables, migrations 0001/0002.
- Sandbox runtime role has no direct table access to catalogue governance tables and has EXECUTE only on approved catalogue governance functions.
- Production runtime role exists only on the Production branch; Sandbox checks assert branch-local role separation.
- Hushfree M remains draft; its revision remains pending; all 11 asset intake records remain quarantined with rights unknown and no storage key.

GitHub Actions runs a static SQL dollar-quote delimiter check. It does not connect to Neon and does not execute these database assertions. Execute the read-only SQL scripts separately against the correct Neon branches and record their results in TESTING.md.

Tenant isolation and invitation authorization scenarios were executed during HO-DB-01 and HO-SEC-01 using temporary fixtures in Sandbox. Evidence and expected behavior are recorded in TESTING.md. Do not copy test fixtures into Production.

The Sandbox branch contains only `hushoffice_sandbox_app`; `hushoffice_prod_app` exists only on the Production branch. Do not query Production-role grants from the Sandbox branch.
