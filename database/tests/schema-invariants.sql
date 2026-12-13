-- HO-TEST-01 / HO-SEC-02 / HO-PROD-01 read-only schema invariant checks.
-- Production remains at migrations 0001/0002. Sandbox receives migrations 0003 and 0004.
WITH migration_state AS (
  SELECT
    EXISTS (SELECT 1 FROM schema_migrations WHERE version='0003_oidc_runtime_security_functions') AS ho_sec_02_applied,
    EXISTS (SELECT 1 FROM schema_migrations WHERE version='0004_catalogue_governance') AS ho_prod_01_applied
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
      AND CASE WHEN (SELECT ho_prod_01_applied FROM migration_state) THEN
        to_regclass('public.catalogue_import_batches') IS NOT NULL
        AND to_regclass('public.catalogue_import_events') IS NOT NULL
        AND to_regclass('public.asset_intake_records') IS NOT NULL
        AND NOT has_table_privilege(role_name,'catalogue_import_batches','SELECT')
        AND NOT has_table_privilege(role_name,'catalogue_import_batches','INSERT')
        AND NOT has_table_privilege(role_name,'asset_intake_records','SELECT')
        AND NOT has_table_privilege(role_name,'asset_intake_records','UPDATE')
        AND has_function_privilege(role_name,'catalogue_create_import_batch(uuid,text,jsonb)','EXECUTE')
        AND has_function_privilege(role_name,'catalogue_review_import_batch(uuid,uuid,text,text)','EXECUTE')
        AND has_function_privilege(role_name,'catalogue_list_import_batches(uuid)','EXECUTE')
        AND has_function_privilege(role_name,'catalogue_list_asset_intake(uuid)','EXECUTE')
        AND has_function_privilege(role_name,'catalogue_review_asset_intake(uuid,uuid,text,text,text,jsonb,text)','EXECUTE')
      ELSE true END
    END AS least_privilege_pass
  FROM runtime_role
)
SELECT
  stats.table_count = CASE WHEN migration_state.ho_prod_01_applied THEN 42 WHEN migration_state.ho_sec_02_applied THEN 39 ELSE 38 END AS table_count_pass,
  stats.rls_enabled_count = CASE WHEN migration_state.ho_prod_01_applied THEN 23 ELSE 20 END AS rls_enabled_pass,
  stats.rls_forced_count = CASE WHEN migration_state.ho_prod_01_applied THEN 23 ELSE 20 END AS rls_forced_pass,
  (SELECT count(*) FROM schema_migrations WHERE version IN ('0001_initial_domain_schema','0002_auth_sessions_invitations'))=2
    AND ((SELECT count(*) FROM schema_migrations WHERE version='0003_oidc_runtime_security_functions') = CASE WHEN migration_state.ho_sec_02_applied THEN 1 ELSE 0 END)
    AND ((SELECT count(*) FROM schema_migrations WHERE version='0004_catalogue_governance') = CASE WHEN migration_state.ho_prod_01_applied THEN 1 ELSE 0 END) AS migrations_pass,
  (SELECT count(*) FROM roles)=6 AS baseline_roles_pass,
  (SELECT count(*) FROM tenants)=0 AND (SELECT count(*) FROM app_users)=0
    AND (SELECT count(*) FROM sessions)=0 AND (SELECT count(*) FROM leads)=0
    AND (SELECT count(*) FROM auth_sessions)=0 AND (SELECT count(*) FROM tenant_invitations)=0 AS no_customer_data_pass,
  CASE WHEN migration_state.ho_prod_01_applied THEN
    (SELECT count(*) FROM products WHERE model_code='HUSHFREE-M' AND status='draft')=1
    AND (SELECT count(*) FROM product_revisions pr JOIN products p ON p.id=pr.product_id WHERE p.model_code='HUSHFREE-M' AND pr.revision_code='PUBLIC-SOURCE-2026-12-13' AND pr.approval_state='pending')=1
    AND (SELECT count(*) FROM product_dimensions d JOIN product_revisions pr ON pr.id=d.product_revision_id JOIN products p ON p.id=pr.product_id WHERE p.model_code='HUSHFREE-M')=3
    AND (SELECT count(*) FROM materials)=8
    AND (SELECT count(*) FROM finishes)=35
    AND (SELECT count(*) FROM compatibility_rules cr JOIN product_revisions pr ON pr.id=cr.product_revision_id JOIN products p ON p.id=pr.product_id WHERE p.model_code='HUSHFREE-M' AND cr.rule_code='OPTION_MATRIX_UNVERIFIED' AND cr.severity='review')=1
    AND (SELECT count(*) FROM asset_intake_records WHERE rights_status='unknown' AND review_status='quarantined' AND storage_key IS NULL)=11
  ELSE true END AS catalogue_seed_pass,
  privileges.least_privilege_pass,
  privileges.role_name AS branch_runtime_role,
  migration_state.ho_sec_02_applied AS ho_sec_02_migration_applied,
  migration_state.ho_prod_01_applied AS ho_prod_01_migration_applied
FROM stats CROSS JOIN privileges CROSS JOIN migration_state;
