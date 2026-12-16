import { HealthPanel } from "../components/health-panel.js";
import { getRuntimeEnvironment, isOidcConfigured } from "../lib/runtime-config.js";

export const dynamic = "force-dynamic";

const modules = [
  { code: "01", name: "Sales & Product Studio", detail: "Kiosk, kwalifikacja wymagań i handoff konsultanta.", state: "Foundation" },
  { code: "02", name: "Enterprise 3D Copilot", detail: "Docelowa konfiguracja produktu, scena 3D i wizualizacja.", state: "Roadmap" },
  { code: "03", name: "Product Intelligence", detail: "Katalog, warianty, kompatybilność i dane producenta.", state: "Schema ready" },
  { code: "04", name: "AI Design Agent", detail: "Schematyczne propozycje, deterministyczny Rules Engine i kolejka akceptacji.", state: "Implemented / provider pending" },
  { code: "05", name: "Quality & Approval", detail: "PASS / REVIEW_REQUIRED / REJECTED oraz tenant-scoped human approval.", state: "Implemented / OIDC pending" },
  { code: "06", name: "Rendering Workers", detail: "Izolowane zadania renderowania i wersjonowane artefakty.", state: "Not provisioned" }
];

export default function Home() {
  const environment = getRuntimeEnvironment();
  const authReady = isOidcConfigured();

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="HushOffice AI home">
          <span className="brand-mark">HO</span>
          <span><small>HUSHOFFICE AI</small><strong>Visual Studio</strong></span>
        </a>
        <div className="topbar-right">
          <span className={environment === "production" ? "env-pill production" : "env-pill sandbox"}>
            {environment === "unknown" ? "ENV NOT SET" : environment.toUpperCase()}
          </span>
          <span className="version-pill">RUNTIME FOUNDATION 0.1.0</span>
        </div>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow light">Enterprise Product & Visualization Workspace</p>
          <h1>Od wymagań klienta<br /><em>do zatwierdzonej wizualizacji.</em></h1>
          <p className="hero-description">Jedna platforma dla konsultantów, klientów i zespołów produktowych. Katalog producenta, reguły konfiguracji, AI Design Agent i kontrolowana wizualizacja 3D.</p>
          <div className="hero-flags"><span>PL / EN / DE / FR</span><span>RULES FIRST</span><span>HUMAN APPROVAL</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="halo halo-one" /><div className="halo halo-two" />
          <div className="pod-shell"><div className="pod-roof" /><div className="pod-glass" /><div className="pod-door" /><div className="pod-back" /><div className="pod-seat" /><div className="pod-table" /></div>
          <div className="art-caption"><span className="art-dot" /> PRODUCT MODEL / CONCEPT PREVIEW</div>
        </div>
      </section>
      <nav className="ho-launchers" aria-label="Workspace previews"><a href="/studio"><span>00</span><strong>Uruchom 3D Studio</strong><small>Interactive product visualization workspace</small></a><a href="/kiosk"><span>01</span><strong>Uruchom kiosk klienta</strong><small>Customer qualification demo</small></a><a href="/workspace"><span>02</span><strong>Otwórz workspace konsultanta</strong><small>Session queue demo</small></a><a href="/catalogue"><span>03</span><strong>Otwórz Product Intelligence</strong><small>Manufacturer catalogue and governance</small></a><a href="/design-agent"><span>04</span><strong>Otwórz AI Design Agent</strong><small>Intent, Rules Engine and human approval</small></a></nav>
      <section className="section-heading">
        <div><p className="eyebrow">Platform architecture</p><h2>Product modules</h2></div>
        <p className="muted section-note">Moduły są rozdzielone domenowo. Funkcje produkcyjne będą aktywowane po walidacji danych, bezpieczeństwa i integracji.</p>
      </section>
      <section className="module-grid">
        {modules.map((module) => (
          <article className="module-card" key={module.code}>
            <div className="module-top"><span className="module-code">{module.code}</span><span className="module-state">{module.state}</span></div>
            <h3>{module.name}</h3><p>{module.detail}</p>
          </article>
        ))}
      </section>
      <section className="status-grid">
        <HealthPanel />
        <aside className="security-card">
          <div className="health-heading"><div><p className="eyebrow">Identity & access</p><h2>Staff authentication</h2></div><span className={authReady ? "status status-ready" : "status status-warn"}>{authReady ? "CONFIGURED" : "DISABLED"}</span></div>
          <p className="muted">Dostęp konsultanta i administratora wymaga zweryfikowanego OIDC, aktywnego członkostwa tenant oraz uprawnień RBAC.</p>
          <div className="security-line"><span>OIDC provider</span><strong>{authReady ? "Configured" : "Awaiting provider"}</strong></div>
          <div className="security-line"><span>Tenant context</span><strong>Server-side only</strong></div>
          <div className="security-line"><span>Demo role selector</span><strong>Non-production</strong></div>
        </aside>
      </section>
      <footer className="footer"><span>HushOffice AI · Independent product workspace</span><span>Runtime baseline · No customer data · No production staff login</span></footer>
    </main>
  );
}
