import { WorkspaceKiosk } from "../../components/workspace-kiosk.js";
import { AuthGate, AuthStatusBar } from "../../components/auth-gate.js";
import { getServerAuthContext } from "../../lib/server/auth-context.js";
import { isOidcConfigured } from "../../lib/runtime-config.js";
export const metadata = { title: "Workspace konsultanta | HushOffice AI", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function WorkspacePage() {
  if (!isOidcConfigured()) return <WorkspaceKiosk mode="workspace" />;
  const context = await getServerAuthContext().catch(() => ({ authenticated: false, memberships: [] }));
  if (!context.authenticated) return <AuthGate />;
  if (!context.tenantId) return <AuthGate user={{ email: context.email, displayName: context.displayName }} memberships={context.memberships} tenantRequired />;
  return (
    <>
      <main className="ho-product-shell">
        <header className="ho-app-header">
          <a className="ho-brand" href="/"><span className="ho-brand-mark">HO</span><span><small>HUSHOFFICE AI</small><strong>Visual Studio</strong></span></a>
          <strong className="ho-header-title">Workspace konsultanta</strong>
          <a className="ho-back-link" href="/">Panel główny</a>
        </header>
        <AuthStatusBar context={context} />
      </main>
      <WorkspaceKiosk mode="workspace" authenticated />
    </>
  );
}
