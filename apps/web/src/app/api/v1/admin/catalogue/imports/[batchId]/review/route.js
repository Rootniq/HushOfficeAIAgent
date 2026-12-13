import { NextResponse } from "next/server";
import { getRequestAuthContext, hasAnyRole } from "../../../../../../../../lib/server/auth-context.js";
import { getSqlClient } from "../../../../../../../../lib/server/database.js";
import { parseCookies, requireCsrf } from "../../../../../../../../lib/server/auth-cookies.js";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function POST(request, { params }) {
  const context = await getRequestAuthContext(request);
  if (!context.authenticated || !hasAnyRole(context, ["platform_admin"])) return NextResponse.json({ status: "admin_forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  if (!requireCsrf(request, parseCookies(request))) return NextResponse.json({ status: "csrf_failed" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  try {
    const { batchId } = await params;
    const body = await request.json();
    if (!["approve", "reject", "changes_requested"].includes(body?.decision)) return NextResponse.json({ status: "invalid_decision" }, { status: 422 });
    const sql = getSqlClient();
    const result = await sql.query("SELECT * FROM catalogue_review_import_batch($1,$2::uuid,$3,$4)", [context.userId, batchId, body.decision, String(body.note || "").slice(0, 2000)]);
    return NextResponse.json({ result: result[0] }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ status: "review_failed" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
