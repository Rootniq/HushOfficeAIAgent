import { NextResponse } from "next/server";
import { createRateLimitHash, getOidcConfig, hashToken, openState, exchangeAuthorizationCode, discoverOidc, verifyIdToken, createRandomToken, safeEqual } from "../../../../../lib/server/oidc.js";
import { consumeAuthRateLimit, createAuthSession, resolveIdentity } from "../../../../../lib/server/auth-store.js";
import { appendCookie, clearCookie, parseCookies, SESSION_COOKIE, STATE_COOKIE, TENANT_COOKIE, CSRF_COOKIE } from "../../../../../lib/server/auth-cookies.js";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
function failure(status, code) {
  const response = NextResponse.json({ status: "error", code }, { status, headers: { "Cache-Control": "no-store" } });
  clearCookie(response.headers, STATE_COOKIE);
  return response;
}
export async function GET(request) {
  const config = getOidcConfig();
  if (!config) return failure(503, "oidc_disabled");
  const url = new URL(request.url);
  if (url.searchParams.has("error")) return failure(401, "identity_provider_rejected");
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const cookies = parseCookies(request);
  if (!code || !returnedState || !cookies[STATE_COOKIE]) return failure(400, "invalid_callback");
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",").pop()?.trim() || "unknown";
  const bucket = createRateLimitHash("callback:" + ip, config.sessionSecret);
  if (!(await consumeAuthRateLimit(bucket, 20, 600))) return failure(429, "rate_limited");
  try {
    const state = openState(cookies[STATE_COOKIE], config.sessionSecret);
    if (!safeEqual(state.state, returnedState)) return failure(400, "state_mismatch");
    const metadata = await discoverOidc(config);
    const tokens = await exchangeAuthorizationCode(config, metadata, code, state.verifier);
    const claims = await verifyIdToken(tokens.id_token, { config, metadata, nonce: state.nonce });
    const provider = "oidc:" + config.issuer;
    const identities = await resolveIdentity(provider, claims.sub);
    if (!identities.length || identities.every((identity) => !(identity.role_codes || []).length)) return failure(403, "identity_not_provisioned");
    const user = identities[0];
    const rawSession = createRandomToken(32);
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
    const userAgent = request.headers.get("user-agent") || "";
    const ipHash = createRateLimitHash("ip:" + ip, config.sessionSecret);
    const userAgentHash = hashToken(userAgent);
    const sessionId = await createAuthSession({ userId: user.user_id, provider, subject: claims.sub, tokenHash: hashToken(rawSession), expiresAt, ipHash, userAgentHash });
    if (!sessionId) return failure(500, "session_creation_failed");
    const csrf = createRandomToken(32);
    const response = NextResponse.redirect(new URL("/workspace", request.url), 303);
    appendCookie(response.headers, SESSION_COOKIE, rawSession, { maxAge: 8 * 60 * 60 });
    appendCookie(response.headers, CSRF_COOKIE, csrf, { maxAge: 8 * 60 * 60, httpOnly: false });
    clearCookie(response.headers, TENANT_COOKIE);
    if (identities.length === 1) appendCookie(response.headers, TENANT_COOKIE, user.tenant_id, { maxAge: 8 * 60 * 60 });
    clearCookie(response.headers, STATE_COOKIE);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch { return failure(401, "authentication_failed"); }
}
