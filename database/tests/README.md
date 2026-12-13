# Database verification scripts

Run schema-invariants.sql as hushoffice_owner against both Sandbox and Production branches. It is read-only and returns boolean assertions for table counts, FORCE RLS, migration history, baseline roles, empty customer-data tables, branch-specific least-privilege grants and the Hushfree M draft seed.

Expected HO-PROD-01 state:
- Sandbox: 42 public tables, 23 FORCE-RLS tables, migrations 0001/0002/0003/0004.
- Production: 38 public tables, 20 FORCE-RLS tables, migrations 0001/0002.
- Sandbox runtime role has no direct table access to catalogue_import_batches, catalogue_import_events or asset_intake_records. It has EXECUTE only on the approved catalogue governance functions.
- Hushfree M remains draft; its revision remains pending; all 11 asset intake records remain quarantined with rights unknown and no storage key.

Tenant isolation and invitation authorization scenarios were executed during HO-DB-01 and HO-SEC-01 using temporary fixtures in Sandbox. Evidence and expected behavior are recorded in TESTING.md. Do not copy test fixtures into Production.
