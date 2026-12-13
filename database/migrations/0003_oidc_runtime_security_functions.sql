-- HO-SEC-02 / Migration 0003
-- Narrow SECURITY DEFINER functions provide pre-auth identity/session lookup
-- while preserving FORCE ROW LEVEL SECURITY for application queries.
-- The function owner is hushoffice_owner (BYPASSRLS); branch-local runtime roles receive EXECUTE only.
-- No raw bearer tokens are stored.

CREATE TABLE auth_rate_limits (
  bucket_hash char(64) PRIMARY KEY CHECK(bucket_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK(attempts >= 0),
  blocked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL PRIVILEGES ON auth_rate_limits FROM PUBLIC;

DO $$
DECLARE role_name text;
BEGIN
  FOR role_name IN SELECT rolname FROM pg_roles WHERE rolname IN ('hushoffice_sandbox_app','hushoffice_prod_app') LOOP
    EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.auth_rate_limits FROM %I', role_name);
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION auth_resolve_identity(p_provider text, p_subject text)
RETURNS TABLE(user_id uuid, email text, display_name text, tenant_id uuid, tenant_name text, membership_id uuid, role_codes text[])
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
  SELECT u.id, u.email, u.display_name, t.id, t.name, tm.id,
    COALESCE(array_agg(DISTINCT r.code) FILTER (WHERE r.code IS NOT NULL), ARRAY[]::text[])
  FROM app_users u
  JOIN tenant_memberships tm ON tm.user_id = u.id AND tm.status = 'active'
  JOIN tenants t ON t.id = tm.tenant_id AND t.status = 'active'
  LEFT JOIN membership_roles mr ON mr.tenant_id = tm.tenant_id AND mr.membership_id = tm.id
  LEFT JOIN roles r ON r.id = mr.role_id
  WHERE u.auth_provider = p_provider AND u.auth_subject = p_subject AND u.status = 'active'
  GROUP BY u.id, u.email, u.display_name, t.id, t.name, tm.id
$$;

CREATE OR REPLACE FUNCTION auth_create_session(
  p_user_id uuid, p_provider text, p_subject text, p_token_hash char(64),
  p_expires_at timestamptz, p_ip_hash char(64) DEFAULT NULL, p_user_agent_hash char(64) DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
DECLARE v_session_id uuid;
BEGIN
  IF p_token_hash !~ '^[0-9a-f]{64}$' OR p_expires_at <= now() OR p_expires_at > now() + interval '8 hours' THEN
    RAISE EXCEPTION 'Invalid session parameters' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM app_users WHERE id = p_user_id AND auth_provider = p_provider AND auth_subject = p_subject AND status = 'active') THEN
    RAISE EXCEPTION 'Active identity not found' USING ERRCODE = '42501';
  END IF;
  INSERT INTO auth_sessions(user_id, auth_provider, auth_subject, session_token_hash, expires_at, ip_hash, user_agent_hash)
  VALUES (p_user_id, p_provider, p_subject, p_token_hash, p_expires_at, p_ip_hash, p_user_agent_hash)
  RETURNING id INTO v_session_id;
  RETURN v_session_id;
END;
$$;

CREATE OR REPLACE FUNCTION auth_rotate_session(p_old_hash char(64), p_new_hash char(64))
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
DECLARE v_old auth_sessions%ROWTYPE; v_new_id uuid;
BEGIN
  IF p_new_hash !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid session token hash' USING ERRCODE = '22023'; END IF;
  SELECT * INTO v_old FROM auth_sessions
  WHERE session_token_hash = p_old_hash AND revoked_at IS NULL
    AND expires_at > now() AND last_seen_at > now() - interval '30 minutes'
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Active session not found' USING ERRCODE = '42501'; END IF;
  INSERT INTO auth_sessions(user_id, auth_provider, auth_subject, session_token_hash, expires_at, ip_hash, user_agent_hash)
  VALUES (v_old.user_id, v_old.auth_provider, v_old.auth_subject, p_new_hash, v_old.expires_at, v_old.ip_hash, v_old.user_agent_hash)
  RETURNING id INTO v_new_id;
  UPDATE auth_sessions SET revoked_at = now() WHERE id = v_old.id;
  RETURN v_new_id;
END;
$$;

CREATE OR REPLACE FUNCTION auth_session_context(p_token_hash char(64), p_tenant_id uuid DEFAULT NULL)
RETURNS TABLE(session_id uuid, user_id uuid, email text, display_name text, tenant_id uuid, tenant_name text, membership_id uuid, role_codes text[], expires_at timestamptz)
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
  SELECT s.id, u.id, u.email, u.display_name, t.id, t.name, tm.id,
    COALESCE(array_agg(DISTINCT r.code) FILTER (WHERE r.code IS NOT NULL), ARRAY[]::text[]), s.expires_at
  FROM auth_sessions s
  JOIN app_users u ON u.id = s.user_id AND u.status = 'active'
  JOIN tenant_memberships tm ON tm.user_id = u.id AND tm.status = 'active'
  JOIN tenants t ON t.id = tm.tenant_id AND t.status = 'active'
  LEFT JOIN membership_roles mr ON mr.tenant_id = tm.tenant_id AND mr.membership_id = tm.id
  LEFT JOIN roles r ON r.id = mr.role_id
  WHERE s.session_token_hash = p_token_hash AND s.revoked_at IS NULL
    AND s.expires_at > now() AND s.last_seen_at > now() - interval '30 minutes'
    AND (p_tenant_id IS NULL OR tm.tenant_id = p_tenant_id)
  GROUP BY s.id, u.id, u.email, u.display_name, t.id, t.name, tm.id, s.expires_at
$$;

CREATE OR REPLACE FUNCTION auth_touch_session(p_token_hash char(64))
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
DECLARE v_count integer;
BEGIN
  UPDATE auth_sessions SET last_seen_at = now()
  WHERE session_token_hash = p_token_hash AND revoked_at IS NULL AND expires_at > now()
    AND last_seen_at > now() - interval '30 minutes';
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count = 1;
END;
$$;

CREATE OR REPLACE FUNCTION auth_revoke_session(p_token_hash char(64))
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
DECLARE v_count integer;
BEGIN
  UPDATE auth_sessions SET revoked_at = COALESCE(revoked_at, now())
  WHERE session_token_hash = p_token_hash AND revoked_at IS NULL;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count = 1;
END;
$$;

CREATE OR REPLACE FUNCTION auth_consume_rate_limit(p_bucket_hash char(64), p_limit integer DEFAULT 10, p_window_seconds integer DEFAULT 600)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = off
AS $$
DECLARE v_row auth_rate_limits%ROWTYPE;
BEGIN
  IF p_bucket_hash !~ '^[0-9a-f]{64}$' OR p_limit < 1 OR p_window_seconds < 1 THEN
    RAISE EXCEPTION 'Invalid rate limit parameters' USING ERRCODE = '22023';
  END IF;
  INSERT INTO auth_rate_limits(bucket_hash, window_started_at, attempts)
  VALUES (p_bucket_hash, now(), 0) ON CONFLICT (bucket_hash) DO NOTHING;
  SELECT * INTO v_row FROM auth_rate_limits WHERE bucket_hash = p_bucket_hash FOR UPDATE;
  IF v_row.blocked_until IS NOT NULL AND v_row.blocked_until > now() THEN RETURN false; END IF;
  IF v_row.window_started_at <= now() - make_interval(secs => p_window_seconds) THEN
    UPDATE auth_rate_limits SET window_started_at = now(), attempts = 1, blocked_until = NULL, updated_at = now()
    WHERE bucket_hash = p_bucket_hash;
    RETURN true;
  END IF;
  IF v_row.attempts >= p_limit THEN
    UPDATE auth_rate_limits SET blocked_until = now() + make_interval(secs => p_window_seconds), updated_at = now()
    WHERE bucket_hash = p_bucket_hash;
    RETURN false;
  END IF;
  UPDATE auth_rate_limits SET attempts = attempts + 1, updated_at = now() WHERE bucket_hash = p_bucket_hash;
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION auth_resolve_identity(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION auth_create_session(uuid, text, text, char(64), timestamptz, char(64), char(64)) FROM PUBLIC;
REVOKE ALL ON FUNCTION auth_rotate_session(char(64), char(64)) FROM PUBLIC;
REVOKE ALL ON FUNCTION auth_session_context(char(64), uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION auth_touch_session(char(64)) FROM PUBLIC;
REVOKE ALL ON FUNCTION auth_revoke_session(char(64)) FROM PUBLIC;
REVOKE ALL ON FUNCTION auth_consume_rate_limit(char(64), integer, integer) FROM PUBLIC;

DO $$
DECLARE role_name text;
BEGIN
  FOR role_name IN SELECT rolname FROM pg_roles WHERE rolname IN ('hushoffice_sandbox_app','hushoffice_prod_app') LOOP
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.auth_resolve_identity(text,text) TO %I', role_name);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.auth_create_session(uuid,text,text,char(64),timestamptz,char(64),char(64)) TO %I', role_name);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.auth_rotate_session(char(64),char(64)) TO %I', role_name);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.auth_session_context(char(64),uuid) TO %I', role_name);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.auth_touch_session(char(64)) TO %I', role_name);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.auth_revoke_session(char(64)) TO %I', role_name);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.auth_consume_rate_limit(char(64),integer,integer) TO %I', role_name);
  END LOOP;
END;
$$;
