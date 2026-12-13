import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { createPkcePair, sealState, openState, getOidcConfig, verifyIdToken, safeEqual, hashToken, discoverOidc, exchangeAuthorizationCode } from "./oidc.js";
const secret = "local-test-secret-with-at-least-thirty-two-bytes";
function tokenFor(privateKey, header, claims) {
  const first = Buffer.from(JSON.stringify(header)).toString("base64url");
  const second = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const input = first + "." + second;
  const signature = sign("RSA-SHA256", Buffer.from(input), privateKey).toString("base64url");
  return input + "." + signature;
}
test("creates S256 PKCE values and opaque token hashes", () => {
  const pair = createPkcePair();
  assert.ok(pair.verifier.length >= 43);
  assert.ok(pair.challenge.length >= 43);
  assert.notEqual(pair.verifier, pair.challenge);
  assert.equal(hashToken("abc").length, 64);
});
test("seals and validates short-lived OIDC state", () => {
  const now = Math.floor(Date.now() / 1000);
  const value = sealState({ state: "state-1", nonce: "nonce-1", verifier: "verifier-1", iat: now, exp: now + 60 }, secret);
  assert.equal(openState(value, secret).state, "state-1");
  assert.throws(() => openState(value.slice(0, -2) + "xx", secret));
  assert.equal(safeEqual("same", "same"), true);
  assert.equal(safeEqual("same", "other"), false);
});
test("OIDC configuration fails closed without a strong session secret or openid scope", () => {
  assert.equal(getOidcConfig({ OIDC_ISSUER_URL: "https://id.example", OIDC_CLIENT_ID: "id", OIDC_CLIENT_SECRET: "secret", OIDC_REDIRECT_URI: "https://app.example/callback" }), null);
  const config = getOidcConfig({
    OIDC_ISSUER_URL: "https://id.example", OIDC_CLIENT_ID: "client", OIDC_CLIENT_SECRET: "secret",
    OIDC_REDIRECT_URI: "https://app.example/api/v1/auth/callback", AUTH_SESSION_SECRET: secret
  });
  assert.equal(config.clientAuthMethod, "client_secret_basic");
  assert.ok(getOidcConfig({
    OIDC_ISSUER_URL: "https://id.example", OIDC_CLIENT_ID: "client", OIDC_CLIENT_SECRET: "secret",
    OIDC_CLIENT_AUTH_METHOD: "client_secret_post", OIDC_REDIRECT_URI: "https://app.example/api/v1/auth/callback", AUTH_SESSION_SECRET: secret
  }));
  assert.equal(getOidcConfig({
    OIDC_ISSUER_URL: "https://id.example", OIDC_CLIENT_ID: "client", OIDC_CLIENT_SECRET: "secret",
    OIDC_SCOPES: "profile email", OIDC_REDIRECT_URI: "https://app.example/api/v1/auth/callback", AUTH_SESSION_SECRET: secret
  }), null);
  assert.equal(getOidcConfig({
    OIDC_ISSUER_URL: "https://id.example", OIDC_CLIENT_ID: "client", OIDC_CLIENT_SECRET: "secret",
    OIDC_CLIENT_AUTH_METHOD: "unknown", OIDC_REDIRECT_URI: "https://app.example/api/v1/auth/callback", AUTH_SESSION_SECRET: secret
  }), null);
});
test("mock provider discovery and token exchange support basic and post client authentication", async () => {
  const config = {
    issuer: "https://issuer.example", clientId: "client-1", clientSecret: "client-secret",
    redirectUri: "https://app.example/api/v1/auth/callback", scopes: ["openid", "profile"], clientAuthMethod: "client_secret_basic"
  };
  const metadata = await discoverOidc(config, async () => new Response(JSON.stringify({
    issuer: config.issuer, authorization_endpoint: "https://issuer.example/authorize",
    token_endpoint: "https://issuer.example/token", jwks_uri: "https://issuer.example/jwks",
    response_types_supported: ["code"], code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post"]
  }), { status: 200 }));
  assert.equal(metadata.issuer, config.issuer);
  let basicRequest;
  await exchangeAuthorizationCode(config, metadata, "code-1", "verifier-1", async (_url, options) => {
    basicRequest = options;
    return new Response(JSON.stringify({ id_token: "header.payload.signature" }), { status: 200 });
  });
  assert.match(basicRequest.headers.Authorization, /^Basic /);
  assert.equal(new URLSearchParams(basicRequest.body).has("client_secret"), false);
  let postRequest;
  await exchangeAuthorizationCode({ ...config, clientAuthMethod: "client_secret_post" }, metadata, "code-2", "verifier-2", async (_url, options) => {
    postRequest = options;
    return new Response(JSON.stringify({ id_token: "header.payload.signature" }), { status: 200 });
  });
  assert.equal(postRequest.headers.Authorization, undefined);
  assert.equal(new URLSearchParams(postRequest.body).get("client_secret"), "client-secret");
});
test("verifies RS256 token without requiring email_verified and rejects wrong authorized party", async () => {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = publicKey.export({ format: "jwk" });
  jwk.kid = "test-key"; jwk.use = "sig"; jwk.alg = "RS256";
  const config = { issuer: "https://issuer.example", clientId: "client-1" };
  const now = Math.floor(Date.now() / 1000);
  const claims = { iss: config.issuer, aud: config.clientId, sub: "subject-1", exp: now + 300, iat: now, nonce: "nonce-1", email: "person@example.com" };
  const token = tokenFor(privateKey, { alg: "RS256", kid: "test-key", typ: "JWT" }, claims);
  const fetchImpl = async () => new Response(JSON.stringify({ keys: [jwk] }), { status: 200 });
  const verified = await verifyIdToken(token, { config, metadata: { jwks_uri: "https://issuer.example/jwks" }, nonce: "nonce-1", fetchImpl });
  assert.equal(verified.sub, "subject-1");
  const wrongAzp = tokenFor(privateKey, { alg: "RS256", kid: "test-key" }, { ...claims, azp: "another-client" });
  await assert.rejects(() => verifyIdToken(wrongAzp, { config, metadata: { jwks_uri: "https://issuer.example/jwks" }, nonce: "nonce-1", fetchImpl }), /authorized party mismatch/);
  await assert.rejects(() => verifyIdToken(token, { config, metadata: { jwks_uri: "https://issuer.example/jwks" }, nonce: "wrong", fetchImpl }), /nonce mismatch/);
});
test("rejects wrong audience, missing authorized party for multiple audiences and unsigned tokens", async () => {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = publicKey.export({ format: "jwk" }); jwk.kid = "test-key";
  const config = { issuer: "https://issuer.example", clientId: "client-1" };
  const now = Math.floor(Date.now() / 1000);
  const base = { iss: config.issuer, sub: "subject-1", exp: now + 300, iat: now, nonce: "nonce" };
  const wrongAudience = tokenFor(privateKey, { alg: "RS256", kid: "test-key" }, { ...base, aud: "wrong-client" });
  const multiAudience = tokenFor(privateKey, { alg: "RS256", kid: "test-key" }, { ...base, aud: ["client-1", "other"] });
  const fetchImpl = async () => new Response(JSON.stringify({ keys: [jwk] }), { status: 200 });
  await assert.rejects(() => verifyIdToken(wrongAudience, { config, metadata: { jwks_uri: "https://issuer.example/jwks" }, nonce: "nonce", fetchImpl }), /audience mismatch/);
  await assert.rejects(() => verifyIdToken(multiAudience, { config, metadata: { jwks_uri: "https://issuer.example/jwks" }, nonce: "nonce", fetchImpl }), /authorized party is required/);
  await assert.rejects(() => verifyIdToken("e30.eyJzdWIiOiJ4In0.c2ln", { config, metadata: { jwks_uri: "https://issuer.example/jwks" }, nonce: "nonce", fetchImpl }), /Unsupported ID token algorithm/);
});
