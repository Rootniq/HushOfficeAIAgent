"use client";
import { useEffect, useMemo, useState } from "react";

function formatNumber(value) { return new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 }).format(Number(value)); }
function cookie(name) {
  if (typeof document === "undefined") return "";
  const item = document.cookie.split("; ").find((entry) => entry.startsWith(name + "="));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : "";
}
async function postAdmin(path, body) {
  return fetch(path, { method: "POST", headers: { "Content-Type": "application/json", "x-csrf-token": cookie("__Host-ho_csrf") }, body: JSON.stringify(body) });
}

export function CatalogueStudio({ snapshot, authReady, isAdmin }) {
  const [tab, setTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [payload, setPayload] = useState(JSON.stringify({
    product: { manufacturer: "Hushoffice", family: "Hushfree", model_code: "HUSHFREE-M", name: "Hushfree M" },
    revision: { revision_code: "SOURCE-REVISION-01" },
    dimensions: [], materials: [], finishes: [], accessories: [], rules: [], assets: []
  }, null, 2));
  const [sourceReference, setSourceReference] = useState("https://hushoffice.com/pl/produkty/hushfree-m/");
  const [adminAssets, setAdminAssets] = useState([]);
  const [batches, setBatches] = useState([]);
  const [adminNotice, setAdminNotice] = useState("");
  const product = snapshot?.product;
  const details = snapshot?.details;
  const finishesByMaterial = useMemo(() => (details?.finishes || []).reduce((groups, item) => {
    const key = item.material_name || "Pozostałe";
    groups[key] ||= [];
    groups[key].push(item);
    return groups;
  }, {}), [details]);
  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    Promise.all([
      fetch("/api/v1/admin/catalogue/assets", { cache: "no-store" }).then((r) => r.ok ? r.json() : { assets: [] }),
      fetch("/api/v1/admin/catalogue/imports", { cache: "no-store" }).then((r) => r.ok ? r.json() : { batches: [] })
    ]).then(([assetData, batchData]) => {
      if (active) { setAdminAssets(assetData.assets || []); setBatches(batchData.batches || []); }
    }).catch(() => { if (active) setAdminNotice("Nie udało się pobrać danych administracyjnych."); });
    return () => { active = false; };
  }, [isAdmin]);
  async function submitImport() {
    setNotice("");
    let parsed;
    try { parsed = JSON.parse(payload); } catch { setNotice("Nieprawidłowy JSON."); return; }
    try {
      const response = await fetch("/api/v1/admin/catalogue/imports", {
        method: "POST", headers: { "Content-Type": "application/json", "x-csrf-token": cookie("__Host-ho_csrf") },
        body: JSON.stringify({ sourceReference, payload: parsed })
      });
      const result = await response.json();
      setNotice(response.ok ? "Import zapisany jako oczekujący na weryfikację." : "Import zablokowany: " + (result.errors?.join(" ") || result.status));
      if (response.ok) setBatches((items) => [{ id: result.batchId, status: "pending_review", source_reference: sourceReference, model_code: parsed.product.model_code, product_name: parsed.product.name }, ...items]);
    } catch { setNotice("Nie udało się połączyć z usługą katalogową."); }
  }
  async function reviewBatch(id, decision) {
    setAdminNotice("");
    try {
      const response = await postAdmin("/api/v1/admin/catalogue/imports/" + id + "/review", { decision, note: "HO-PROD-01 administrator review" });
      const result = await response.json();
      setAdminNotice(response.ok ? "Decyzja importu zapisana: " + decision : "Nie udało się wykonać decyzji: " + result.status);
      if (response.ok) setBatches((items) => items.map((item) => item.id === id ? { ...item, status: decision === "approve" ? "approved" : decision } : item));
    } catch { setAdminNotice("Błąd połączenia podczas review importu."); }
  }
  async function reviewAsset(id, decision) {
    setAdminNotice("");
    try {
      const response = await postAdmin("/api/v1/admin/catalogue/assets/" + id + "/review", { decision, note: "HO-PROD-01 asset intake review" });
      const result = await response.json();
      setAdminNotice(response.ok ? "Status assetu: " + result.result.review_status + ". Prawa: " + result.result.rights_status : "Nie udało się wykonać decyzji: " + result.status);
      if (response.ok) setAdminAssets((items) => items.map((item) => item.id === id ? { ...item, review_status: result.result.review_status, rights_status: result.result.rights_status } : item));
    } catch { setAdminNotice("Błąd połączenia podczas review assetu."); }
  }
  return <main className="catalogue-shell">
    <header className="catalogue-header">
      <a className="catalogue-brand" href="/"><span className="catalogue-mark">HO</span><span><small>HUSHOFFICE AI</small><strong>Product Intelligence</strong></span></a>
      <div className="catalogue-header-actions"><span className="catalogue-pill">HO-PROD-01</span><a href="/">Panel główny</a></div>
    </header>
    <section className="catalogue-hero">
      <div><p className="catalogue-eyebrow">Manufacturer catalogue / governed data</p><h1>Katalog produktów i konfiguracji.</h1><p>Źródła producenta, wersje produktu, materiały, reguły kompatybilności i kontrola pochodzenia assetów.</p></div>
      <div className="catalogue-product-visual" aria-label={product ? "Schematyczny podgląd Hushfree M" : "Podgląd produktu niedostępny"}><div className="catalogue-pod-roof"/><div className="catalogue-pod-body"><div className="catalogue-pod-back"/><div className="catalogue-pod-glass"/><div className="catalogue-pod-door"/><div className="catalogue-pod-seat"/><div className="catalogue-pod-table"/></div><span>SCHEMATIC VIEW / NOT CAD</span></div>
    </section>
    <nav className="catalogue-tabs" aria-label="Sekcje katalogu">
      {[["overview","Produkt"],["configuration","Materiały i warianty"],["components","Komponenty"],["rules","Reguły"],["assets","Asset intake"],["governance","Import i akceptacja"]].map(([value,label])=><button key={value} className={tab===value?"active":""} onClick={()=>setTab(value)}>{label}</button>)}
    </nav>
    {!snapshot?.available && <div className="catalogue-alert">Baza katalogowa jest chwilowo niedostępna. Widok pozostaje w trybie bezpiecznym, bez danych zastępczych.</div>}
    {snapshot?.available && !product && <section className="catalogue-card catalogue-empty-state" aria-labelledby="catalogue-empty-title">
      <div className="catalogue-card-top"><span className="catalogue-eyebrow">Environment-aware catalogue</span><span className="catalogue-status review">EMPTY CATALOGUE</span></div>
      <h2 id="catalogue-empty-title">Katalog jest pusty</h2>
      <p className="catalogue-muted">Połączenie z bazą danych działa, ale w tym środowisku nie ma rekordów produktów. To prawidłowy stan Neon Production. Nie wyświetlamy danych demonstracyjnych ani domyślnych parametrów jako danych katalogowych.</p>
      <div className="catalogue-warning">Hushfree M pozostaje dostępny wyłącznie jako rekord draft w odizolowanym środowisku Sandbox. Brak rekordu w Production nie oznacza błędu połączenia ani gotowości produktu do publikacji.</div>
      <div className="catalogue-source"><span>Stan bazy: CONNECTED</span><span>Produkty: 0</span><span>Źródło danych: Neon Production</span></div>
    </section>}
    {snapshot?.available && product && <>
    {tab==="overview" && <section className="catalogue-grid">
      <article className="catalogue-card catalogue-main-card"><div className="catalogue-card-top"><span className="catalogue-eyebrow">Product record</span><span className="catalogue-status draft">DRAFT</span></div><h2>{product?.name || "Hushfree M"}</h2><p className="catalogue-muted">{product?.manufacturer || "Hushoffice"} / {product?.family || "Hushfree"} / {product?.model_code || "HUSHFREE-M"}</p><p>Rekord oparty na opublikowanym profilu produktu. Nie jest zatwierdzoną macierzą wszystkich konfiguracji.</p><div className="catalogue-metrics">{(details?.dimensions || []).map((item)=><div key={item.dimension_code}><span>{({WIDTH:"Szerokość",DEPTH:"Głębokość",HEIGHT:"Wysokość"})[item.dimension_code] || item.dimension_code}</span><strong>{formatNumber(item.value_mm)} mm</strong></div>)}</div><div className="catalogue-source"><span>Źródło: oficjalna karta Hushfree M</span><span>Rewizja: {product?.revision_code || "PUBLIC-SOURCE-2026-12-13"}</span><span>Status rewizji: {product?.approval_state || "pending"}</span></div></article>
      <article className="catalogue-card"><span className="catalogue-eyebrow">Source facts</span><h3>Opublikowane parametry</h3><div className="catalogue-fact"><span>Pojemność</span><strong>1-4 osoby</strong></div><div className="catalogue-fact"><span>Klasa akustyczna</span><strong>A, ISO 23351:2020</strong></div><div className="catalogue-fact"><span>Redukcja poziomu mowy</span><strong>30,2 dB</strong></div><div className="catalogue-fact"><span>Oświetlenie</span><strong>500 lx</strong></div><div className="catalogue-fact"><span>Wentylacja</span><strong>4 × 80 m³/h</strong></div><div className="catalogue-warning">Dane publikowane jako orientacyjne. Aktualne parametry i dostępność opcji wymagają potwierdzenia dokumentacją techniczną.</div></article>
    </section>}
    {tab==="configuration" && <section className="catalogue-card"><span className="catalogue-eyebrow">Published finish families</span><h2>Materiały i wykończenia</h2><p className="catalogue-muted">Kody pochodzą z profilu źródłowego. Brak zatwierdzonej macierzy kombinacji. Wszystkie rekordy pozostają UNVERIFIED.</p>{Object.entries(finishesByMaterial).map(([group,items])=><div className="catalogue-finish-group" key={group}><h3>{group}</h3><div className="catalogue-finish-list">{items.map((item)=><div className="catalogue-finish" key={item.code}><span><b>{item.name}</b><small>{item.properties?.manufacturer_code || item.code}</small></span><em>UNVERIFIED</em></div>)}</div></div>)}</section>}
    {tab==="components" && <section className="catalogue-card"><span className="catalogue-eyebrow">Canonical component groups</span><h2>Komponenty i geometria chroniona</h2><p className="catalogue-muted">Identyfikatory są wewnętrznymi kodami katalogowymi, nie numerami części producenta.</p><div className="catalogue-table-wrap"><table className="catalogue-table"><thead><tr><th>Komponent</th><th>Klasa</th><th>Ochrona</th></tr></thead><tbody>{(details?.components || []).map((item)=><tr key={item.component_code}><td><b>{item.name}</b><small>{item.component_code}</small></td><td>{item.component_class}</td><td>{item.is_protected?"PROTECTED":"REVIEW REQUIRED"}</td></tr>)}</tbody></table></div></section>}
    {tab==="rules" && <section className="catalogue-card"><span className="catalogue-eyebrow">Deterministic policy</span><h2>Reguły kompatybilności</h2><div className="catalogue-rule-list">{(details?.rules || []).map((rule)=><article key={rule.rule_code}><span className="catalogue-status review">REVIEW REQUIRED</span><h3>{rule.rule_code}</h3><p>{rule.predicate?.reason || "Reguła wymaga weryfikacji."}</p><small>Źródło: {rule.source_reference}</small></article>)}</div><div className="catalogue-warning">Brak zatwierdzonej macierzy producenta oznacza, że dobór wyposażenia nie może otrzymać statusu VALIDATED.</div></section>}
    {tab==="assets" && <section className="catalogue-card"><span className="catalogue-eyebrow">Quarantine / provenance</span><h2>Rejestr przyjęcia assetów</h2><p className="catalogue-muted">Metadane plików źródłowych. Binariów nie przeniesiono do publicznego repozytorium ani storage aplikacji.</p><div className="catalogue-asset-summary"><div><strong>{isAdmin?adminAssets.length:11}</strong><span>Rekordów metadanych</span></div><div><strong>{adminAssets.filter((a)=>a.review_status==="approved").length}</strong><span>Assetów zatwierdzonych</span></div><div><strong>0</strong><span>Modeli CAD zwalidowanych</span></div></div>{isAdmin&&<><div className="catalogue-admin-list">{adminAssets.map((asset)=><div className="catalogue-admin-row" key={asset.id}><div><b>{asset.original_filename}</b><small>{asset.asset_type} · {asset.availability_status} · rights: {asset.rights_status} · {asset.review_status}</small></div><div className="catalogue-admin-actions"><button disabled={asset.review_status==="validated"||asset.review_status==="approved"} onClick={()=>reviewAsset(asset.id,"validate")}>Waliduj metadane</button><button disabled={asset.review_status==="rejected"||asset.review_status==="approved"} onClick={()=>reviewAsset(asset.id,"reject")}>Odrzuć</button></div></div>)}</div><p className="catalogue-muted">Akceptacja assetu jest zablokowana do czasu przechowywania binariów w prywatnym storage i dostarczenia dowodu praw oraz permitted uses.</p></> }<div className="catalogue-warning">Prawa do wykorzystania pozostają UNKNOWN. Plik HUSH FREE M.dwg występuje wyłącznie jako metadane z wcześniejszego rejestru. Oryginalne bajty nie są dostępne w bieżącym środowisku.</div></section>}
    {tab==="governance" && <section className="catalogue-grid"><article className="catalogue-card"><span className="catalogue-eyebrow">Import workflow</span><h2>Kontrolowany import</h2><ol className="catalogue-steps"><li>Źródło i payload JSON</li><li>Kwarantanna danych i assetów</li><li>Walidacja struktury</li><li>Weryfikacja przez platform_admin</li><li>Akceptacja do katalogu roboczego</li><li>Osobna certyfikacja i publikacja</li></ol><div className="catalogue-warning">Import i akceptacja wymagają aktywnego OIDC oraz roli platform_admin. Logowanie pozostaje obecnie wyłączone.</div>{isAdmin&&<><h3>Oczekujące importy</h3>{batches.map((batch)=><div className="catalogue-admin-row" key={batch.id}><div><b>{batch.product_name || batch.model_code}</b><small>{batch.source_reference} · {batch.status}</small></div>{batch.status==="pending_review"&&<div className="catalogue-admin-actions"><button onClick={()=>reviewBatch(batch.id,"approve")}>Zatwierdź do draft</button><button onClick={()=>reviewBatch(batch.id,"reject")}>Odrzuć</button><button onClick={()=>reviewBatch(batch.id,"changes_requested")}>Do poprawy</button></div>}</div>)}</>}</article><article className="catalogue-card"><span className="catalogue-eyebrow">Admin control</span><h2>Panel administracyjny</h2>{!authReady?<p>OIDC nie jest skonfigurowane. Funkcje zapisu są fail-closed.</p>:!isAdmin?<p>Wymagana aktywna sesja z rolą platform_admin.</p>:<><label>Źródło<input value={sourceReference} onChange={(e)=>setSourceReference(e.target.value)}/></label><label>Payload JSON<textarea rows={12} value={payload} onChange={(e)=>setPayload(e.target.value)}/></label><button className="catalogue-primary" onClick={submitImport}>Prześlij do weryfikacji</button>{notice&&<p role="status">{notice}</p>}</>}</article></section>}
    </>}
    {adminNotice&&<div className="catalogue-alert" role="status">{adminNotice}</div>}
    <footer className="catalogue-footer"><span>HushOffice AI · Independent product workspace</span><span>HO-PROD-01 · Sandbox catalogue baseline · Production unchanged</span></footer>
  </main>;
}
