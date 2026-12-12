"use client";

import { useEffect, useState } from "react";

export function HealthPanel() {
  const [state, setState] = useState({ loading: true, data: null });

  async function refresh() {
    setState({ loading: true, data: null });
    try {
      const response = await fetch("/api/health/ready", { cache: "no-store" });
      const data = await response.json();
      setState({ loading: false, data: { ...data, httpOk: response.ok } });
    } catch {
      setState({ loading: false, data: { status: "not_ready", database: "unavailable" } });
    }
  }

  useEffect(() => { refresh(); }, []);

  const ready = state.data?.status === "ready";
  return (
    <section className="health-card" aria-live="polite">
      <div className="health-heading">
        <div>
          <p className="eyebrow">Runtime readiness</p>
          <h2>Environment connection</h2>
        </div>
        <span className={state.loading ? "status status-pending" : ready ? "status status-ready" : "status status-warn"}>
          {state.loading ? "CHECKING" : ready ? "READY" : "NOT READY"}
        </span>
      </div>
      {state.loading ? (
        <p className="muted">Checking the configured database branch…</p>
      ) : (
        <div className="health-facts">
          <div><span>Application environment</span><strong>{state.data?.environment || "unknown"}</strong></div>
          <div><span>Database connectivity</span><strong>{state.data?.database || "unavailable"}</strong></div>
          <div><span>Runtime role scope</span><strong>{state.data?.roleScope || "not verified"}</strong></div>
          <div><span>PostgreSQL major</span><strong>{state.data?.postgresMajor || "not detected"}</strong></div>
        </div>
      )}
      <button className="refresh-button" onClick={refresh} type="button">Refresh status</button>
    </section>
  );
}
