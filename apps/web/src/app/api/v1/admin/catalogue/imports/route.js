import { NextResponse } from "next/server";
import { getRequestAuthContext, hasAnyRole } from "../../../../../../lib/server/auth-context.js";
import { getSqlClient } from "../../../../../../lib/server/database.js";
import { parseCookies, requireCsrf } from "../../../../../../lib/server/auth-cookies.js";
import { validateCatalogueImport } from "../../../../../../lib/catalogue-validation.js";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(request) {
  const context = await getRequestAuthContext(request);
  if (!context.authenticated || !hasAnyRole(context, ["platform_admin"])) return NextResponse.json({ status: "admin_forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  try {
    const batches = await getSqlClient().query("SELECT * FROM catalogue_list_import_batches($1)", [context.userId]);
    return NextResponse.json({ batches }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ status: "catalogue_admin_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
export async function POST(request) {
  const context = await getRequestAuthContext(request);
  if (!context.authenticated || !hasAnyRole(context, ["platform_admin"])) return NextResponse.json({ status: "admin_forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  if (!requireCsrf(request, parseCookies(request))) return NextResponse.json({ status: "csrf_failed" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  try {
    if (Number(request.headers.get("content-length") || 0) > 1024 * 1024) return NextResponse.json({ status: "payload_too_large" }, { status: 413 });
    const body = await request.json();
    const validation = validateCatalogueImport(body?.payload);
    if (!validation.valid) return NextResponse.json({ status: "validation_failed", errors: validation.errors }, { status: 422, headers: { "Cache-Control": "no-store" } });
    const rows = await getSqlClient().query("SELECT catalogue_create_import_batch($1,$2,$3::jsonb) AS id", [context.userId, body.sourceReference, JSON.stringify(body.payload)]);
    return NextResponse.json({ status: "pending_review", batchId: rows[0]?.id }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ status: "import_failed" }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
