REVOKE ALL PRIVILEGES ON auth_sessions,tenant_invitations FROM hushoffice_prod_app;
GRANT SELECT,INSERT,UPDATE ON auth_sessions TO hushoffice_prod_app;
GRANT SELECT,INSERT,UPDATE ON tenant_invitations TO hushoffice_prod_app;