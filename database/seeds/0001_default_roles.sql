-- HO-DB-01 / Baseline RBAC roles
INSERT INTO roles(code,name,description,scope) VALUES
('platform_admin','Platform Administrator','Cross-tenant platform administration','system'),
('tenant_admin','Tenant Administrator','Tenant membership and configuration administration','tenant'),
('consultant','Consultant','Customer consultation and handoff','tenant'),
('sales_consultant','Sales Consultant','Lead qualification and sales workflow','tenant'),
('quality_reviewer','Quality Reviewer','Review QA evidence and approve outputs','tenant'),
('viewer','Viewer','Read-only project access','tenant')
ON CONFLICT(code) DO NOTHING;
