-- HO-TEST-01 / HO-SEC-02 read-only schema invariant checks.
-- Production remains at migration 0002 until a separate release; Sandbox receives 0003 first.
WITH migration_state AS (
  SELECT EXISTS (SELECT 1 FROM schema_migrations WHERE version='0003_oidc_runtime_security_functions') AS ho_sec_02_applied
),
stats AS (
  SELECT count(*) FILTER (WHERE c.relkind='r') AS table_count,
         count(*) FILTER (WHERE c.relkind='r' AND c.relrowsecurity) AS rls_enabled_count,
         count(*) FILTER (WHERE c.relkind='r' AND c.relforcerowsecurity) AS rls_forced_count
  FROM pg_class c WHERE c.relnamespace='public'::regnamespace
),
runtime_role AS (
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='hushoffice_sandbox_app') THEN 'hushoffice_sandbox_app'
    WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='hushoffice_prod_app') THEN 'hushoffice_prod_app'
    ELSE NULL END AS role_name
),
privileges AS (
  SELECT role_name,
    CASE WHEN role_name IS NULL THEN false ELSE
      has_table_privilege(role_name,'products','SELECT')
      AND NOT has_table_privilege(role_name,'products','INSERT')
      AND has_table_privilege(role_name,'sessions','INSERT')
      AND NOT has_table_privilege(role_name,'schema_migrations','SELECT')
      AND has_table_privilege(role_name,'audit_logs','INSERT')
      AND NOT has_table_privilege(role_name,'audit_logs','UPDATE')
      AND CASE WHEN (SELECT ho_sec_02_applied FROM migration_state) THEN
        to_regprocedure('auth_session_context(character,uuid)') IS NOT NULL
        AND has_function_privilege(role_name,'auth_session_context(character,uuid)','EXECUTE')
        AND to_regprocedure('auth_rotate_session(character,character)') IS NOT NULL
        AND has_function_privilege(role_name,'auth_rotate_session(character,character)','EXECUTE')
        AND to_regclass('public.auth_rate_limits') IS NOT NULL
        AND NOT has_table_privilege(role_name,'auth_rate_limits','SELECT')
      ELSE true END
    END AS least_privilege_pass
  FROM runtime_role
)
SELECT
  stats.table_count = CASE WHEN migration_state.ho_sec_02_applied THEN 39 ELSE 38 END AS table_count_pass,
  stats.rls_enabled_count=20 AS rls_enabled_pass,
  stats.rls_forced_count=20 AS rls_forced_pass,
  (SELECT count(*) FROM schema_migrations WHERE version IN ('0001_initial_domain_schema','0002_auth_sessions_invitations'))=2
    AND ((SELECT count(*) FROM schema_migrations WHERE version='0003_oidc_runtime_security_functions') = CASE WHEN migration_state.ho_sec_02_applied THEN 1 ELSE 0 END) AS migrations_pass,
  (SELECT count(*) FROM roles)=6 AS baseline_roles_pass,
  (SELECT count(*) FROM tenants)=0 AND (SELECT count(*) FROM app_users)=0
    AND (SELECT count(*) FROM sessions)=0 AND (SELECT count(*) FROM leads)=0
    AND (SELECT count(*) FROM auth_sessions)=0 AND (SELECT count(*) FROM tenant_invitations)=0 AS no_customer_data_pass,
  privileges.least_privilege_pass,
  privileges.role_name AS branch_runtime_role,
  migration_state.ho_sec_02_applied AS ho_sec_02_migration_applied
FROM stats CROSS JOIN privileges CROSS JOIN migration_state;
