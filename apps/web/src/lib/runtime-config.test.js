import test from "node:test";
import assert from "node:assert/strict";
import { getExpectedDatabaseRole, getRuntimeEnvironment, isDatabaseConfigured, isOidcConfigured } from "./runtime-config.js";
test("maps only the two approved runtime environments", () => {
  assert.equal(getRuntimeEnvironment("sandbox"), "sandbox");
  assert.equal(getRuntimeEnvironment("production"), "production");
  assert.equal(getRuntimeEnvironment("preview"), "unknown");
  assert.equal(getRuntimeEnvironment(undefined), "unknown");
});
test("selects the branch-specific runtime role", () => {
  assert.equal(getExpectedDatabaseRole("sandbox"), "hushoffice_sandbox_app");
  assert.equal(getExpectedDatabaseRole("production"), "hushoffice_prod_app");
  assert.equal(getExpectedDatabaseRole("unknown"), null);
});
test("fails closed when database or OIDC configuration is incomplete", () => {
  assert.equal(isDatabaseConfigured({ DATABASE_URL: "" }), false);
  assert.equal(isDatabaseConfigured({ DATABASE_URL: "postgresql://example" }), true);
  assert.equal(isOidcConfigured({ OIDC_ISSUER_URL: "https://issuer.example", OIDC_CLIENT_ID: "id" }), false);
  assert.equal(isOidcConfigured({
    OIDC_ISSUER_URL: "https://issuer.example", OIDC_CLIENT_ID: "id", OIDC_CLIENT_SECRET: "secret",
    OIDC_REDIRECT_URI: "https://app.example/callback", AUTH_SESSION_SECRET: "x".repeat(32)
  }), true);
  assert.equal(isOidcConfigured({
    OIDC_ISSUER_URL: "https://issuer.example", OIDC_CLIENT_ID: "id", OIDC_CLIENT_SECRET: "secret",
    OIDC_REDIRECT_URI: "https://app.example/callback", AUTH_SESSION_SECRET: "short"
  }), false);
});
