import { getCatalogueSnapshot } from "../../lib/server/catalogue.js";
import { getServerAuthContext } from "../../lib/server/auth-context.js";
import { isOidcConfigured } from "../../lib/runtime-config.js";
import { CatalogueStudio } from "../../components/catalogue-studio.js";
export const dynamic = "force-dynamic";
export const metadata = { title: "Product Intelligence | HushOffice AI", robots: { index: false, follow: false } };
export default async function CataloguePage() {
  const snapshot = await getCatalogueSnapshot();
  const authReady = isOidcConfigured();
  const context = authReady ? await getServerAuthContext().catch(() => ({ authenticated: false, roles: [] })) : { authenticated: false, roles: [] };
  return <CatalogueStudio snapshot={snapshot} authReady={authReady} isAdmin={Boolean(context.authenticated && context.roles?.includes("platform_admin"))} />;
}
