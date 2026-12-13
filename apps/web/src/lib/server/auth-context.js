import "server-only";
import { cookies } from "next/headers";
import { getAuthSessionContexts, touchAuthSession } from "./auth-store.js";
import { hashToken } from "./oidc.js";
export async function resolveAuthContext(sessionToken, tenantId = null) {
  if (!sessionToken) return { authenticated: false, memberships: [] };
  const tokenHash = hashToken(sessionToken);
  const rows = await getAuthSessionContexts(tokenHash, tenantId);
  if (!rows.length) return { authenticated: false, memberships: [] };
  await touchAuthSession(tokenHash);
  const memberships = rows.map((row) => ({ tenantId: row.tenant_id, tenantName: row.tenant_name, membershipId: row.membership_id, roles: row.role_codes || [] }))
    .filter((membership) => membership.roles.length > 0);
  if (!memberships.length) return { authenticated: false, memberships: [] };
  const selected = tenantId ? memberships[0] : memberships.length === 1 ? memberships[0] : null;
  return {
    authenticated: true, userId: rows[0].user_id, email: rows[0].email, displayName: rows[0].display_name,
    sessionId: rows[0].session_id, expiresAt: rows[0].expires_at, memberships,
    tenantId: selected?.tenantId || null, tenantName: selected?.tenantName || null,
    membershipId: selected?.membershipId || null, roles: selected?.roles || []
  };
}
export async function getServerAuthContext() {
  const store = await cookies();
  return resolveAuthContext(store.get("__Host-ho_session")?.value, store.get("__Host-ho_tenant")?.value || null);
}
export async function getRequestAuthContext(request) {
  const values = {};
  for (const part of (request.headers.get("cookie") || "").split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    try { values[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim()); } catch {}
  }
  return resolveAuthContext(values["__Host-ho_session"], values["__Host-ho_tenant"] || null);
}
export function hasAnyRole(context, allowedRoles) {
  return Boolean(context?.authenticated && context?.tenantId && context.roles.some((role) => allowedRoles.includes(role)));
}
