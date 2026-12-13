import { NextResponse } from "next/server";
import { buildAuthorizationUrl, createPkcePair, createRandomToken, createRateLimitHash, getOidcConfig, sealState, discoverOidc } from "../../../../../lib/server/oidc.js";
import { consumeAuthRateLimit } from "../../../../../lib/server/auth-store.js";
import { appendCookie, STATE_COOKIE } from "../../../../../lib/server/auth-cookies.js";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(request) {
  const config = getOidcConfig();
  if (!config) return NextResponse.json({ status: "disabled", message: "OIDC is not configured for this environment." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",").pop()?.trim() || "unknown";
  const bucket = createRateLimitHash("login:" + ip, config.sessionSecret);
  if (!(await consumeAuthRateLimit(bucket, 10, 600))) return NextResponse.json({ status: "rate_limited" }, { status: 429, headers: { "Cache-Control": "no-store" } });
  try {
    const metadata = await discoverOidc(config);
    const pkce = createPkcePair();
    const state = createRandomToken(32);
    const nonce = createRandomToken(32);
    const now = Math.floor(Date.now() / 1000);
    const envelope = sealState({ state, nonce, verifier: pkce.verifier, iat: now, exp: now + 600 }, config.sessionSecret);
    const destination = buildAuthorizationUrl(config, metadata, state, nonce, pkce.challenge);
    const response = NextResponse.redirect(destination, 302);
    appendCookie(response.headers, STATE_COOKIE, envelope, { maxAge: 600 });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json({ status: "identity_provider_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
