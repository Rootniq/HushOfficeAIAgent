REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM hushoffice_sandbox_app;
GRANT USAGE ON SCHEMA public TO hushoffice_sandbox_app;
GRANT SELECT ON products,product_revisions,product_variants,product_components,product_dimensions,materials,finishes,accessories,compatibility_rules,geometry_assets,asset_versions,asset_provenance,material_textures,scene_presets,roles,tenants,tenant_memberships,membership_roles TO hushoffice_sandbox_app;
GRANT SELECT,INSERT,UPDATE ON app_users TO hushoffice_sandbox_app;
GRANT SELECT,INSERT,UPDATE,DELETE ON tenant_memberships,membership_roles,sessions,conversation_messages,requirements,consent_records,leads,consultant_notes,configurations,component_placements,design_proposals,render_jobs,render_artifacts,qa_reports,approval_events TO hushoffice_sandbox_app;
GRANT SELECT,INSERT ON audit_logs TO hushoffice_sandbox_app;
REVOKE ALL PRIVILEGES ON schema_migrations,integration_configs,environment_configs FROM hushoffice_sandbox_app;
-- Prevent provider default grants from widening access to future tables.
ALTER DEFAULT PRIVILEGES FOR ROLE hushoffice_owner IN SCHEMA public REVOKE ALL ON TABLES FROM hushoffice_sandbox_app;
ALTER DEFAULT PRIVILEGES FOR ROLE hushoffice_owner IN SCHEMA public REVOKE ALL ON SEQUENCES FROM hushoffice_sandbox_app;
