# Database verification scripts

Run schema-invariants.sql as hushoffice_owner against both Sandbox and Production branches. It is read-only and returns boolean assertions for table count, FORCE RLS, migration history, baseline roles, empty customer-data tables and branch-specific least-privilege grants.

Tenant isolation and invitation authorization scenarios were executed during HO-DB-01 and HO-SEC-01 using temporary fixtures in Sandbox. Evidence and expected behavior are recorded in TESTING.md. Do not copy test fixtures into Production.
