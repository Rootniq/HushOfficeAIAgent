import { createCipheriv, createDecipheriv, createHash, createHmac, createPublicKey, randomBytes, timingSafeEqual, verify as cryptoVerify } from "node:crypto";
const CLOCK_SKEW_SECONDS = 60;
const ALLOWED_ALGORITHMS = new Set(["RS256", "ES256"]);
function encode(value) { return Buffer.from(value).toString("base64url"); }
function decodeJson(value) { return JSON.parse(Buffer.from(value, "base64url").toString("utf8")); }
function normalizeIssuer(value) {
  const issuer = String(value || "").trim();
  const url = new URL(issuer);
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(url.hostname)) throw new Error("OIDC issuer must use HTTPS");
  if (url.username || url.password || url.search || url.hash) throw new Error("OIDC issuer URL contains forbidden components");
  return issuer;
}
export function getOidcConfig(env = process.env) {
  const required = [env.OIDC_ISSUER_URL, env.OIDC_CLIENT_ID, env.OIDC_CLIENT_SECRET, env.OIDC_REDIRECT_URI, env.AUTH_SESSION_SECRET];
  if (required.some((value) => !value) || Buffer.byteLength(env.AUTH_SESSION_SECRET, "utf8") < 32) return null;
  try {
    const issuer = normalizeIssuer(env.OIDC_ISSUER_URL);
    const redirect = new URL(env.OIDC_REDIRECT_URI);
    if ((redirect.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(redirect.hostname)) ||
        redirect.username || redirect.password || redirect.search || redirect.hash) return null;
    const clientAuthMethod = env.OIDC_CLIENT_AUTH_METHOD || "client_secret_basic";
    if (!["client_secret_basic", "client_secret_post"].includes(clientAuthMethod)) return null;
    const scopes = (env.OIDC_SCOPES || "openid profile email").split(/\s+/).filter(Boolean);
    if (!scopes.includes("openid")) return null;
    return {
      issuer, clientId: env.OIDC_CLIENT_ID, clientSecret: env.OIDC_CLIENT_SECRET,
      clientAuthMethod, redirectUri: redirect.toString(), scopes,
      sessionSecret: env.AUTH_SESSION_SECRET, requireMfa: env.AUTH_REQUIRE_MFA === "true"
    };
  } catch { return null; }
}
export function createPkcePair() {
  const verifier = encode(randomBytes(32));
  const challenge = encode(createHash("sha256").update(verifier).digest());
  return { verifier, challenge };
}
export function createRandomToken(bytes = 32) { return encode(randomBytes(bytes)); }
export function hashToken(value) { return createHash("sha256").update(value, "utf8").digest("hex"); }
export function createRateLimitHash(value, secret) { return createHmac("sha256", secret).update(value || "unknown").digest("hex"); }
export function sealState(payload, secret) {
  const key = createHash("sha256").update(secret, "utf8").digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  return [encode(iv), encode(cipher.getAuthTag()), encode(ciphertext)].join(".");
}
export function openState(value, secret, now = Date.now()) {
  const parts = String(value || "").split(".");
  if (parts.length !== 3) throw new Error("Invalid OIDC state envelope");
  const key = createHash("sha256").update(secret, "utf8").digest();
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(parts[0], "base64url"));
  decipher.setAuthTag(Buffer.from(parts[1], "base64url"));
  const plaintext = Buffer.concat([decipher.update(Buffer.from(parts[2], "base64url")), decipher.final()]).toString("utf8");
  const payload = JSON.parse(plaintext);
  const nowSeconds = Math.floor(now / 1000);
  if (!Number.isFinite(payload.exp) || payload.exp < nowSeconds || !Number.isFinite(payload.iat) || payload.iat > nowSeconds + CLOCK_SKEW_SECONDS || payload.iat < nowSeconds - 660) {
    throw new Error("OIDC state expired or invalid");
  }
  return payload;
}
async function fetchJson(url, fetchImpl) {
  const response = await fetchImpl(url, { headers: { Accept: "application/json" }, cache: "no-store", redirect: "error" });
  if (!response.ok) throw new Error("OIDC metadata request failed");
  return response.json();
}
export async function discoverOidc(config, fetchImpl = fetch) {
  const discoveryUrl = config.issuer.replace(/\/$/, "") + "/.well-known/openid-configuration";
  const metadata = await fetchJson(discoveryUrl, fetchImpl);
  if (metadata.issuer !== config.issuer) throw new Error("OIDC issuer mismatch");
  if (!metadata.authorization_endpoint || !metadata.token_endpoint || !metadata.jwks_uri) throw new Error("OIDC discovery document is incomplete");
  for (const endpoint of [metadata.authorization_endpoint, metadata.token_endpoint, metadata.jwks_uri]) {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(url.hostname)) throw new Error("OIDC endpoints must use HTTPS");
  }
  if (Array.isArray(metadata.response_types_supported) && !metadata.response_types_supported.includes("code")) throw new Error("OIDC provider does not support authorization code flow");
  if (Array.isArray(metadata.code_challenge_methods_supported) && !metadata.code_challenge_methods_supported.includes("S256")) throw new Error("OIDC provider does not support PKCE S256");
  if (Array.isArray(metadata.token_endpoint_auth_methods_supported) && !metadata.token_endpoint_auth_methods_supported.includes(config.clientAuthMethod)) {
    throw new Error("OIDC client authentication method is not supported by provider");
  }
  return metadata;
}
export function buildAuthorizationUrl(config, metadata, state, nonce, challenge) {
  const url = new URL(metadata.authorization_endpoint);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("scope", config.scopes.join(" "));
  url.searchParams.set("state", state);
  url.searchParams.set("nonce", nonce);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.toString();
}
export async function exchangeAuthorizationCode(config, metadata, code, verifier, fetchImpl = fetch) {
  const params = { grant_type: "authorization_code", code, redirect_uri: config.redirectUri, code_verifier: verifier };
  const headers = { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" };
  if (config.clientAuthMethod === "client_secret_post") {
    params.client_id = config.clientId;
    params.client_secret = config.clientSecret;
  } else {
    const credentials = encodeURIComponent(config.clientId) + ":" + encodeURIComponent(config.clientSecret);
    headers.Authorization = "Basic " + Buffer.from(credentials).toString("base64");
  }
  const response = await fetchImpl(metadata.token_endpoint, { method: "POST", headers, body: new URLSearchParams(params), cache: "no-store", redirect: "error" });
  if (!response.ok) throw new Error("OIDC token exchange failed");
  const tokens = await response.json();
  if (typeof tokens.id_token !== "string") throw new Error("OIDC response has no ID token");
  return tokens;
}
export async function verifyIdToken(token, { config, metadata, nonce, fetchImpl = fetch, now = Date.now() }) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("Malformed ID token");
  const header = decodeJson(parts[0]);
  const claims = decodeJson(parts[1]);
  if (!ALLOWED_ALGORITHMS.has(header.alg) || !header.kid || (Array.isArray(header.crit) && header.crit.length)) {
    throw new Error("Unsupported ID token algorithm or critical header");
  }
  const nowSeconds = Math.floor(now / 1000);
  if (claims.iss !== config.issuer) throw new Error("ID token issuer mismatch");
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(config.clientId)) throw new Error("ID token audience mismatch");
  if (claims.azp && claims.azp !== config.clientId) throw new Error("ID token authorized party mismatch");
  if (audiences.length > 1 && !claims.azp) throw new Error("ID token authorized party is required for multiple audiences");
  if (!claims.sub || typeof claims.sub !== "string") throw new Error("ID token subject missing");
  if (!Number.isFinite(claims.exp) || claims.exp < nowSeconds - CLOCK_SKEW_SECONDS) throw new Error("ID token expired");
  if (!Number.isFinite(claims.iat) || claims.iat > nowSeconds + CLOCK_SKEW_SECONDS || claims.iat < nowSeconds - 86400) throw new Error("Invalid ID token issued-at claim");
  if (claims.nbf && claims.nbf > nowSeconds + CLOCK_SKEW_SECONDS) throw new Error("ID token is not active");
  if (claims.nonce !== nonce) throw new Error("ID token nonce mismatch");
  const jwks = await fetchJson(metadata.jwks_uri, fetchImpl);
  const jwk = (jwks.keys || []).find((key) => key.kid === header.kid && (!key.use || key.use === "sig") && (!key.alg || key.alg === header.alg));
  if (!jwk) throw new Error("Signing key not found");
  const publicKey = createPublicKey({ key: jwk, format: "jwk" });
  const signature = Buffer.from(parts[2], "base64url");
  const signingInput = Buffer.from(parts[0] + "." + parts[1], "ascii");
  const validSignature = header.alg === "RS256"
    ? cryptoVerify("RSA-SHA256", signingInput, publicKey, signature)
    : cryptoVerify("sha256", signingInput, { key: publicKey, dsaEncoding: "ieee-p1363" }, signature);
  if (!validSignature) throw new Error("Invalid ID token signature");
  if (config.requireMfa) {
    const methods = Array.isArray(claims.amr) ? claims.amr.map((item) => String(item).toLowerCase()) : [];
    if (!methods.includes("mfa") && !String(claims.acr || "").toLowerCase().includes("mfa")) throw new Error("Provider MFA claim is required");
  }
  return claims;
}
export function safeEqual(left, right) {
  const a = Buffer.from(String(left || ""));
  const b = Buffer.from(String(right || ""));
  return a.length === b.length && timingSafeEqual(a, b);
}
