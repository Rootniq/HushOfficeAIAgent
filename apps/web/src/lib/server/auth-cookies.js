export const SESSION_COOKIE = "__Host-ho_session";
export const STATE_COOKIE = "__Host-ho_oidc_state";
export const TENANT_COOKIE = "__Host-ho_tenant";
export const CSRF_COOKIE = "__Host-ho_csrf";
export function parseCookies(request) {
  const result = {};
  for (const part of (request.headers.get("cookie") || "").split(";")) {
    const index = part.indexOf("=");
    if (index > 0) {
      try { result[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim()); } catch {}
    }
  }
  return result;
}
export function appendCookie(headers, name, value, options = {}) {
  const parts = [name + "=" + encodeURIComponent(value), "Path=/"];
  if (options.maxAge !== undefined) parts.push("Max-Age=" + options.maxAge);
  if (options.httpOnly !== false) parts.push("HttpOnly");
  parts.push("Secure", "SameSite=Lax");
  headers.append("Set-Cookie", parts.join("; "));
}
export function clearCookie(headers, name, httpOnly = true) { appendCookie(headers, name, "", { maxAge: 0, httpOnly }); }
export function requireSameOrigin(request) {
  try {
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");
    const expected = new URL(request.url).origin;
    if (origin && origin !== expected) return false;
    if (!origin && referer && new URL(referer).origin !== expected) return false;
    return Boolean(origin || referer);
  } catch { return false; }
}
export function requireCsrf(request, cookies) {
  const header = request.headers.get("x-csrf-token");
  return requireSameOrigin(request) && Boolean(header && cookies[CSRF_COOKIE] && header === cookies[CSRF_COOKIE]);
}
