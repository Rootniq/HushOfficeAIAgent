import { NextResponse } from "next/server";
import { hashToken } from "../../../../../lib/server/oidc.js";
import { revokeAuthSession } from "../../../../../lib/server/auth-store.js";
import { clearCookie, parseCookies, requireCsrf, SESSION_COOKIE, TENANT_COOKIE, CSRF_COOKIE } from "../../../../../lib/server/auth-cookies.js";
export const dynamic = "force-dynamic";
export async function POST(request) {
  const cookies = parseCookies(request);
  if (!requireCsrf(request, cookies)) return NextResponse.json({ status: "forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  if (cookies[SESSION_COOKIE]) {
    try { await revokeAuthSession(hashToken(cookies[SESSION_COOKIE])); }
    catch { return NextResponse.json({ status: "session_revocation_failed" }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
  }
  const response = new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  clearCookie(response.headers, SESSION_COOKIE);
  clearCookie(response.headers, TENANT_COOKIE);
  clearCookie(response.headers, CSRF_COOKIE, false);
  return response;
}
