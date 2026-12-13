import "server-only";
import { getSqlClient } from "./database.js";
export async function consumeAuthRateLimit(bucketHash, limit = 10, windowSeconds = 600) {
  const sql = getSqlClient();
  const rows = await sql.query("select auth_consume_rate_limit($1, $2, $3) as allowed", [bucketHash, limit, windowSeconds]);
  return rows[0]?.allowed === true;
}
export async function resolveIdentity(provider, subject) {
  const sql = getSqlClient();
  return sql.query("select * from auth_resolve_identity($1, $2)", [provider, subject]);
}
export async function createAuthSession({ userId, provider, subject, tokenHash, expiresAt, ipHash, userAgentHash }) {
  const sql = getSqlClient();
  const rows = await sql.query("select auth_create_session($1, $2, $3, $4, $5, $6, $7) as session_id",
    [userId, provider, subject, tokenHash, expiresAt, ipHash, userAgentHash]);
  return rows[0]?.session_id || null;
}
export async function rotateAuthSession(oldTokenHash, newTokenHash) {
  const sql = getSqlClient();
  const rows = await sql.query("select auth_rotate_session($1, $2) as session_id", [oldTokenHash, newTokenHash]);
  return rows[0]?.session_id || null;
}
export async function getAuthSessionContexts(tokenHash, tenantId = null) {
  const sql = getSqlClient();
  return sql.query("select * from auth_session_context($1, $2::uuid)", [tokenHash, tenantId]);
}
export async function touchAuthSession(tokenHash) {
  const sql = getSqlClient();
  const rows = await sql.query("select auth_touch_session($1) as active", [tokenHash]);
  return rows[0]?.active === true;
}
export async function revokeAuthSession(tokenHash) {
  const sql = getSqlClient();
  const rows = await sql.query("select auth_revoke_session($1) as revoked", [tokenHash]);
  return rows[0]?.revoked === true;
}
export async function runTenantQueries(context, queries) {
  if (!context?.userId || !context?.tenantId || !Array.isArray(queries) || !queries.length) throw new Error("Trusted tenant context is required");
  const sql = getSqlClient();
  const results = await sql.transaction([
    sql.query("select set_config('app.user_id', $1, true)", [context.userId]),
    sql.query("select set_config('app.tenant_id', $1, true)", [context.tenantId]),
    ...queries
  ]);
  return results.slice(2);
}
