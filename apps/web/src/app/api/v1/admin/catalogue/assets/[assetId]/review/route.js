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
    const { assetId } = await params;
    const body = await request.json();
    if (!["validate", "approve", "reject"].includes(body?.decision)) return NextResponse.json({ status: "invalid_decision" }, { status: 422 });
    const rows = await getSqlClient().query("SELECT * FROM catalogue_review_asset_intake($1,$2::uuid,$3,$4,$5,$6::jsonb,$7)", [
      context.userId, assetId, body.decision, body.rightsStatus || null, body.evidence || null,
      JSON.stringify(body.permittedUses || []), String(body.note || "").slice(0, 2000)
    ]);
    return NextResponse.json({ result: rows[0] }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ status: "asset_review_failed" }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
