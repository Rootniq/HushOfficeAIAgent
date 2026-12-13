import { NextResponse } from "next/server";
import { resolveAuthContext } from "../../../../../lib/server/auth-context.js";
import { rotateAuthSession } from "../../../../../lib/server/auth-store.js";
import { createRandomToken, hashToken } from "../../../../../lib/server/oidc.js";
import { appendCookie, parseCookies, requireCsrf, SESSION_COOKIE, TENANT_COOKIE, CSRF_COOKIE } from "../../../../../lib/server/auth-cookies.js";
export const dynamic = "force-dynamic";
export async function POST(request) {
  const cookies = parseCookies(request);
  if (!requireCsrf(request, cookies)) return NextResponse.json({ status: "forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  if (!cookies[SESSION_COOKIE]) return NextResponse.json({ status: "unauthenticated" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  try {
    const body = await request.json();
    if (typeof body.tenantId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.tenantId)) {
      return NextResponse.json({ status: "invalid_tenant" }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    const context = await resolveAuthContext(cookies[SESSION_COOKIE], body.tenantId);
    if (!context.authenticated || context.tenantId !== body.tenantId) {
      return NextResponse.json({ status: "tenant_forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
    }
    const nextSession = createRandomToken(32);
    const rotated = await rotateAuthSession(hashToken(cookies[SESSION_COOKIE]), hashToken(nextSession));
    if (!rotated) return NextResponse.json({ status: "session_rotation_failed" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    const nextCsrf = createRandomToken(32);
    const maxAge = Math.max(0, Math.floor((new Date(context.expiresAt).getTime() - Date.now()) / 1000));
    const response = NextResponse.json({ status: "active", tenantId: body.tenantId }, { headers: { "Cache-Control": "no-store" } });
    appendCookie(response.headers, SESSION_COOKIE, nextSession, { maxAge });
    appendCookie(response.headers, TENANT_COOKIE, body.tenantId, { maxAge });
    appendCookie(response.headers, CSRF_COOKIE, nextCsrf, { httpOnly: false, maxAge });
    return response;
  } catch {
    return NextResponse.json({ status: "invalid_request" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
}
