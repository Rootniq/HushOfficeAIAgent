import { NextResponse } from "next/server";
import { getRequestAuthContext, hasAnyRole } from "../../../../../../lib/server/auth-context.js";
import { getSqlClient } from "../../../../../../lib/server/database.js";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(request) {
  const context = await getRequestAuthContext(request);
  if (!context.authenticated || !hasAnyRole(context, ["platform_admin"])) return NextResponse.json({ status: "admin_forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  try {
    const assets = await getSqlClient().query("SELECT * FROM catalogue_list_asset_intake($1)", [context.userId]);
    return NextResponse.json({ assets }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ status: "asset_intake_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
