export function getRuntimeEnvironment(value = process.env.APP_ENV) {
  if (value === "production") return "production";
  if (value === "sandbox") return "sandbox";
  return "unknown";
}
export function getExpectedDatabaseRole(environment = getRuntimeEnvironment()) {
  if (environment === "production") return "hushoffice_prod_app";
  if (environment === "sandbox") return "hushoffice_sandbox_app";
  return null;
}
export function isDatabaseConfigured(env = process.env) {
  return typeof env.DATABASE_URL === "string" && env.DATABASE_URL.startsWith("postgres");
}
export function isOidcConfigured(env = process.env) {
  return Boolean(env.OIDC_ISSUER_URL && env.OIDC_CLIENT_ID && env.OIDC_CLIENT_SECRET && env.OIDC_REDIRECT_URI &&
    typeof env.AUTH_SESSION_SECRET === "string" && Buffer.byteLength(env.AUTH_SESSION_SECRET, "utf8") >= 32);
}
