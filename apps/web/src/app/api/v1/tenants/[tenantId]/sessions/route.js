import { NextResponse } from "next/server";
import { getRequestAuthContext, hasAnyRole } from "../../../../../../lib/server/auth-context.js";
import { getSqlClient } from "../../../../../../lib/server/database.js";
import { runTenantQueries } from "../../../../../../lib/server/auth-store.js";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(request, { params }) {
  const context = await getRequestAuthContext(request);
  if (!context.authenticated || !context.tenantId) return NextResponse.json({ status: "unauthenticated_or_tenant_required" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const routeParams = await params;
  if (routeParams.tenantId !== context.tenantId) return NextResponse.json({ status: "tenant_forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  if (!hasAnyRole(context, ["tenant_admin", "platform_admin", "consultant", "sales_consultant", "quality_reviewer", "viewer"])) {
    return NextResponse.json({ status: "role_forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const sql = getSqlClient();
    const query = sql.query("select id, locale, status, consent_status, created_at, updated_at from sessions where tenant_id = $1 order by created_at desc limit 50", [context.tenantId]);
    const [rows] = await runTenantQueries(context, [query]);
    return NextResponse.json({ sessions: rows || [] }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ status: "tenant_query_failed" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
