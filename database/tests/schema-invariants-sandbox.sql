-- Read-only HO-PROD-01 assertions. Run against Neon Sandbox only.
WITH stats AS (
 SELECT count(*) FILTER(WHERE c.relkind='r') AS tables,
        count(*) FILTER(WHERE c.relkind='r' AND c.relrowsecurity) AS rls,
        count(*) FILTER(WHERE c.relkind='r' AND c.relforcerowsecurity) AS forced
 FROM pg_class c WHERE c.relnamespace='public'::regnamespace
),
product AS (
 SELECT p.id AS product_id,r.id AS revision_id
 FROM products p JOIN product_revisions r ON r.product_id=p.id
 WHERE p.model_code='HUSHFREE-M' AND r.revision_code='PUBLIC-SOURCE-2026-12-13'
)
SELECT
 (SELECT count(*) FROM schema_migrations WHERE version='0004_catalogue_governance')=1 AS migration_0004_recorded,
 stats.tables=42 AS table_count_pass,
 stats.rls=23 AND stats.forced=23 AS rls_pass,
 (SELECT count(*) FROM catalogue_import_batches)=1
   AND (SELECT count(*) FROM catalogue_import_batches WHERE status='pending_review')=1 AS import_batch_pass,
 (SELECT count(*) FROM catalogue_import_events)=1 AS import_event_pass,
 (SELECT count(*) FROM asset_intake_records)=11
   AND (SELECT count(*) FROM asset_intake_records WHERE rights_status='unknown' AND review_status='quarantined' AND storage_key IS NULL)=11 AS asset_quarantine_pass,
 (SELECT count(*) FROM product_dimensions d JOIN product p ON d.product_revision_id=p.revision_id)=3 AS dimensions_pass,
 (SELECT count(*) FROM product_variants v JOIN product p ON v.product_revision_id=p.revision_id)=1 AS variant_pass,
 (SELECT count(*) FROM product_components c JOIN product p ON c.product_revision_id=p.revision_id)=10 AS components_pass,
 (SELECT count(*) FROM materials)=8 AS materials_pass,
 (SELECT count(*) FROM finishes)=35 AS finishes_pass,
 (SELECT count(*) FROM compatibility_rules c JOIN product p ON c.product_revision_id=p.revision_id WHERE c.rule_code='OPTION_MATRIX_UNVERIFIED' AND c.severity='review' AND c.active)=1 AS review_rule_pass,
 NOT has_table_privilege('hushoffice_sandbox_app','catalogue_import_batches','SELECT')
   AND NOT has_table_privilege('hushoffice_sandbox_app','catalogue_import_batches','INSERT')
   AND NOT has_table_privilege('hushoffice_sandbox_app','catalogue_import_events','SELECT')
   AND NOT has_table_privilege('hushoffice_sandbox_app','asset_intake_records','SELECT')
   AND NOT has_table_privilege('hushoffice_sandbox_app','asset_intake_records','UPDATE') AS no_direct_table_access_pass,
 has_function_privilege('hushoffice_sandbox_app','catalogue_create_import_batch(uuid,text,jsonb)','EXECUTE')
   AND has_function_privilege('hushoffice_sandbox_app','catalogue_review_import_batch(uuid,uuid,text,text)','EXECUTE')
   AND has_function_privilege('hushoffice_sandbox_app','catalogue_list_import_batches(uuid)','EXECUTE')
   AND has_function_privilege('hushoffice_sandbox_app','catalogue_list_asset_intake(uuid)','EXECUTE')
   AND has_function_privilege('hushoffice_sandbox_app','catalogue_review_asset_intake(uuid,uuid,text,text,text,jsonb,text)','EXECUTE') AS approved_function_grants_pass,
 NOT has_function_privilege('hushoffice_prod_app','catalogue_create_import_batch(uuid,text,jsonb)','EXECUTE')
   AND NOT has_function_privilege('hushoffice_prod_app','catalogue_review_import_batch(uuid,uuid,text,text)','EXECUTE')
   AND NOT has_function_privilege('hushoffice_prod_app','catalogue_list_import_batches(uuid)','EXECUTE')
   AND NOT has_function_privilege('hushoffice_prod_app','catalogue_list_asset_intake(uuid)','EXECUTE')
   AND NOT has_function_privilege('hushoffice_prod_app','catalogue_review_asset_intake(uuid,uuid,text,text,text,jsonb,text)','EXECUTE') AS production_role_isolated_pass,
 NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename IN('catalogue_import_batches','catalogue_import_events','asset_intake_records')) AS no_direct_policies_pass
FROM stats;
