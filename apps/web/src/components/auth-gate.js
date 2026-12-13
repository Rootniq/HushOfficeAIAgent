"use client";
import { useState } from "react";
function readCookie(name) {
  const entry = document.cookie.split("; ").find((part) => part.startsWith(name + "="));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : "";
}
export function AuthGate({ memberships = [], user = null, tenantRequired = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function selectTenant(tenantId) {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/v1/tenants/active", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": readCookie("__Host-ho_csrf") },
        body: JSON.stringify({ tenantId })
      });
      if (!response.ok) throw new Error("Nie udało się aktywować wybranego obszaru.");
      window.location.assign("/workspace");
    } catch (reason) { setError(reason.message || "Wystąpił błąd."); setBusy(false); }
  }
  async function logout() {
    setBusy(true);
    try {
      const response = await fetch("/api/v1/auth/logout", { method: "POST", headers: { "X-CSRF-Token": readCookie("__Host-ho_csrf") } });
      if (!response.ok) throw new Error("Nie udało się unieważnić sesji. Spróbuj ponownie.");
      window.location.assign("/");
    } catch (reason) { setError(reason.message || "Wylogowanie nie powiodło się."); setBusy(false); }
  }
  return (
    <main className="ho-product-shell">
      <header className="ho-app-header">
        <a className="ho-brand" href="/"><span className="ho-brand-mark">HO</span><span><small>HUSHOFFICE AI</small><strong>Visual Studio</strong></span></a>
        <a className="ho-back-link" href="/">Panel główny</a>
      </header>
      <section className="ho-surface" style={{ maxWidth: 720, margin: "48px auto" }}>
        <p className="ho-eyebrow">Identity & access</p>
        <h1 style={{ fontSize: 30, margin: "6px 0 12px" }}>Dostęp do workspace</h1>
        {user ? <p className="muted">Zalogowano jako {user.displayName || user.email || "użytkownik"}.</p> : <p className="muted">Workspace konsultanta wymaga zweryfikowanej tożsamości i aktywnego członkostwa organizacji.</p>}
        {!user && <a className="ho-button ho-primary" href="/api/v1/auth/login">Zaloguj przez dostawcę organizacji</a>}
        {tenantRequired && <div style={{ marginTop: 22 }}>
          <h2>Wybierz organizację</h2><p className="muted">Dostęp zostanie przyznany wyłącznie w zakresie aktywnego członkostwa.</p>
          {memberships.map((membership) => <button key={membership.tenantId} className="ho-session-item" disabled={busy} onClick={() => selectTenant(membership.tenantId)}>
            <strong>{membership.tenantName}</strong><small>{membership.roles.join(", ") || "Brak przypisanej roli"}</small>
          </button>)}
        </div>}
        {error && <p role="alert" style={{ color: "#9b3329" }}>{error}</p>}
        {user && <button className="ho-button ho-secondary" style={{ marginTop: 18 }} disabled={busy} onClick={logout}>Wyloguj</button>}
      </section>
    </main>
  );
}
export function AuthStatusBar({ context }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    setBusy(true);
    try {
      const response = await fetch("/api/v1/auth/logout", { method: "POST", headers: { "X-CSRF-Token": readCookie("__Host-ho_csrf") } });
      if (!response.ok) throw new Error("Nie udało się unieważnić sesji. Spróbuj ponownie.");
      window.location.assign("/");
    } catch (reason) { setError(reason.message || "Wylogowanie nie powiodło się."); setBusy(false); }
  }
  return (
    <div className="ho-demo-notice" style={{ background: "#e7f2ec", borderColor: "#c5ddce", color: "#1f6b52" }}>
      <span><b>SESJA ZWERYFIKOWANA</b> {context.displayName || context.email} · {context.tenantName} · {context.roles.join(", ")}</span>
      <button className="ho-button ho-secondary" disabled={busy} onClick={logout}>Wyloguj</button>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
