-- HO-SEC-01 / Migration 0002
-- Server-managed sessions and tenant invitations. No raw bearer tokens are persisted.
CREATE TABLE auth_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  auth_provider text NOT NULL,
  auth_subject text NOT NULL,
  session_token_hash char(64) NOT NULL UNIQUE CHECK(session_token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  mfa_verified_at timestamptz,
  ip_hash char(64),
  user_agent_hash char(64),
  CHECK(expires_at > created_at),
  CHECK(last_seen_at >= created_at)
);
CREATE INDEX idx_auth_sessions_user_active ON auth_sessions(user_id,expires_at) WHERE revoked_at IS NULL;
ALTER TABLE auth_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_sessions FORCE ROW LEVEL SECURITY;
CREATE POLICY user_self_scope ON auth_sessions USING(user_id=current_app_user_id()) WITH CHECK(user_id=current_app_user_id());

CREATE TABLE tenant_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email text NOT NULL CHECK(email=lower(email)),
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  invited_by_membership_id uuid NOT NULL,
  token_hash char(64) NOT NULL UNIQUE CHECK(token_hash ~ '^[0-9a-f]{64}$'),
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','expired','revoked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  revoked_at timestamptz,
  CHECK(expires_at > created_at),
  FOREIGN KEY(tenant_id,invited_by_membership_id) REFERENCES tenant_memberships(tenant_id,id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX uq_tenant_invitation_pending_email ON tenant_invitations(tenant_id,email) WHERE status='pending';
CREATE INDEX idx_tenant_invitations_expiry ON tenant_invitations(tenant_id,expires_at) WHERE status='pending';
ALTER TABLE tenant_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_invitations FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_invitation_admin_scope ON tenant_invitations
USING (
  tenant_id=current_tenant_id()
  AND EXISTS (
    SELECT 1
    FROM tenant_memberships tm
    JOIN membership_roles mr ON mr.tenant_id=tm.tenant_id AND mr.membership_id=tm.id
    JOIN roles r ON r.id=mr.role_id
    WHERE tm.tenant_id=tenant_invitations.tenant_id
      AND tm.user_id=current_app_user_id()
      AND tm.status='active'
      AND r.code IN ('tenant_admin','platform_admin')
  )
)
WITH CHECK (
  tenant_id=current_tenant_id()
  AND EXISTS (
    SELECT 1
    FROM tenant_memberships tm
    JOIN membership_roles mr ON mr.tenant_id=tm.tenant_id AND mr.membership_id=tm.id
    JOIN roles r ON r.id=mr.role_id
    WHERE tm.tenant_id=tenant_invitations.tenant_id
      AND tm.user_id=current_app_user_id()
      AND tm.status='active'
      AND r.code IN ('tenant_admin','platform_admin')
  )
);
