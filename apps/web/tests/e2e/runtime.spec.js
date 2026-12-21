import { test, expect } from "@playwright/test";

test("liveness endpoint reports a safe sandbox runtime state", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  const payload = await response.json();
  expect(payload).toMatchObject({
    status: "ok",
    service: "hushoffice-ai-visual-studio",
    environment: process.env.EXPECTED_ENVIRONMENT || "sandbox",
    authentication: "disabled"
  });
  expect(JSON.stringify(payload)).not.toMatch(/password|secret|DATABASE_URL|postgresql:/i);
});

test("readiness endpoint matches the expected branch environment", async ({ request }) => {
  const response = await request.get("/api/health/ready");
  const expectDatabaseReady = process.env.EXPECT_DATABASE_READY === "true";
  expect(response.status()).toBe(expectDatabaseReady ? 200 : 503);
  const payload = await response.json();
  if (expectDatabaseReady) {
    expect(payload).toMatchObject({ status: "ready", environment: process.env.EXPECTED_ENVIRONMENT || "sandbox", database: "connected", roleScope: "verified", postgresMajor: 18 });
  } else {
    expect(payload).toMatchObject({ status: "not_ready", environment: process.env.EXPECTED_ENVIRONMENT || "sandbox", database: "not_configured" });
  }
  expect(JSON.stringify(payload)).not.toMatch(/password|secret|DATABASE_URL|postgresql:/i);
});

test("home page exposes product modules and keeps staff login disabled", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Product modules" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sales & Product Studio" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Enterprise 3D Copilot" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Staff authentication" })).toBeVisible();
  await expect(page.getByText("DISABLED")).toBeVisible();
  const readinessLabel = process.env.EXPECT_DATABASE_READY === "true" ? "READY" : "NOT READY";
  await expect(page.locator(".health-card .status")).toHaveText(readinessLabel);
});

test("security headers and noindex policy are present", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["strict-transport-security"]).toContain("max-age=31536000");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("microphone=(self)");
  expect(headers["content-security-policy"]).toContain("script-src 'self' 'nonce-");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  const html = await response.text();
  expect(html).toMatch(/name="robots"[^>]*content="noindex,\s*nofollow"/i);
});

test("robots endpoint prevents indexing of the runtime workspace", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain("Disallow: /");
});

test("mobile layout collapses the product module grid", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const columns = await page.locator(".module-grid").evaluate((node) => getComputedStyle(node).gridTemplateColumns);
  expect(columns.split(" ").filter(Boolean)).toHaveLength(1);
});


test("customer kiosk completes a local demo handoff without persistence",async({page})=>{
 await page.goto("/kiosk");
 await page.waitForLoadState("networkidle");
 await expect(page.locator(".ho-header-title")).toHaveText("Kiosk klienta");
 await expect(page.getByRole("heading",{name:"Znajdź rozwiązanie dla swojej przestrzeni."})).toBeVisible();
 await expect(page.getByText("TRYB DEMONSTRACYJNY")).toBeVisible();
 await page.getByLabel("Dodatkowe wymagania").fill("Ekran do wideokonferencji.");
 await page.getByRole("button",{name:"Przejdź do podsumowania"}).click();
 await expect(page.getByRole("heading",{name:"Podsumowanie sesji"})).toBeVisible({timeout:10000});

 await page.getByRole("checkbox").check();
 await page.getByRole("button",{name:"Utwórz podgląd przekazania"}).click();
 await expect(page.getByRole("heading",{name:"Przekazanie przygotowane lokalnie"})).toBeVisible();
 await expect(page.getByText(/Nie zostało zapisane w bazie/i)).toBeVisible();
});

test("consultant workspace filters synthetic sessions and adds an ephemeral note",async({page})=>{
 await page.goto("/workspace");
 await expect(page.locator(".ho-header-title")).toHaveText("Workspace konsultanta");
 await expect(page.getByRole("heading",{name:"Sesje i przekazania klientów."})).toBeVisible();
 await expect(page.getByText("TRYB DEMONSTRACYJNY")).toBeVisible();
 await page.getByRole("button",{name:"Inbox i szczegóły"}).click();
 await expect(page.getByRole("heading",{name:"DEMO-1042"})).toBeVisible();
 await page.getByLabel("Dodaj notatkę lokalną").fill("Potwierdzić wymagania.");
 await page.getByRole("button",{name:"Dodaj notatkę"}).click();
 await expect(page.getByText("Potwierdzić wymagania.")).toBeVisible();
});


test("OIDC endpoints fail closed until provider configuration is provisioned", async ({ request }) => {
  const login = await request.get("/api/v1/auth/login");
  expect(login.status()).toBe(503);
  expect(await login.json()).toMatchObject({ status: "disabled" });

  const session = await request.get("/api/v1/auth/session");
  expect(session.status()).toBe(401);
  expect(await session.json()).toMatchObject({ authenticated: false });

  const logout = await request.post("/api/v1/auth/logout");
  expect(logout.status()).toBe(403);

  const tenantSwitch = await request.post("/api/v1/tenants/active", {
    data: { tenantId: "00000000-0000-0000-0000-000000000001" }
  });
  expect(tenantSwitch.status()).toBe(403);
});


test("Product Intelligence catalogue page reflects the actual environment data", async ({ page }) => {
  const response = await page.goto("/catalogue");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Katalog produktów i konfiguracji." })).toBeVisible();
  const environment = process.env.EXPECTED_ENVIRONMENT || "sandbox";
  if (environment === "production") {
    await expect(page.getByRole("heading", { name: "Katalog jest pusty" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Hushfree M" })).toHaveCount(0);
    await expect(page.getByText("PUBLIC-SOURCE-2026-12-13")).toHaveCount(0);
  } else if (process.env.EXPECT_DATABASE_READY === "true") {
    await expect(page.getByRole("heading", { name: "Hushfree M" })).toBeVisible();
    await expect(page.getByText("PUBLIC-SOURCE-2026-12-13")).toBeVisible();
    await page.getByRole("button", { name: "Materiały i warianty" }).click();
    await expect(page.getByRole("heading", { name: "Materiały i wykończenia" })).toBeVisible();
    await expect(page.getByText("UNVERIFIED").first()).toBeVisible();
  } else {
    await expect(page.getByText(/Baza katalogowa jest chwilowo niedostępna/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Hushfree M" })).toHaveCount(0);
  }
});

test("catalogue API returns the expected safe environment state", async ({ request }) => {
  const response = await request.get("/api/v1/catalogue/products");
  const environment = process.env.EXPECTED_ENVIRONMENT || "sandbox";
  if (environment === "production") {
    expect(response.status()).toBe(200);
    const payload = await response.json();
    expect(payload.products).toEqual([]);
    expect(JSON.stringify(payload)).not.toMatch(/HUSHFREE-M|postgresql:|password|secret/i);
  } else if (process.env.EXPECT_DATABASE_READY === "true") {
    expect(response.status()).toBe(200);
    const payload = await response.json();
    expect(payload.products.some((product) => product.model_code === "HUSHFREE-M")).toBeTruthy();
    expect(JSON.stringify(payload)).not.toMatch(/postgresql:|password|secret/i);
  } else {
    expect(response.status()).toBe(503);
    expect(await response.json()).toMatchObject({ status: "catalogue_unavailable" });
  }
});

test("AI Design Agent exposes provider state and environment-safe proposal simulation", async ({ page }) => {
  const response = await page.goto("/design-agent");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Od intencji do kontrolowanej propozycji." })).toBeVisible();
  await expect(page.getByText(/PROVIDER NOT CONFIGURED|OPENAI CONFIGURED/)).toBeVisible();
  const environment = process.env.EXPECTED_ENVIRONMENT || "sandbox";
  if (environment === "production") {
    await expect(page.getByText("Brak dostępnej rewizji produktu w tym środowisku.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Uruchom symulację Rules Engine" })).toHaveCount(0);
  } else if (environment === "sandbox" && process.env.EXPECT_DATABASE_READY === "true") {
    await expect(page.getByRole("button", { name: "Uruchom symulację Rules Engine" })).toBeEnabled();
    await page.getByRole("button", { name: "Uruchom symulację Rules Engine" }).click();
    await expect(page.getByText("REVIEW_REQUIRED").first()).toBeVisible();
    await expect(page.getByText("DETERMINISTIC DEMO")).toBeVisible();
    await expect(page.getByText("PROTECTED_GEOMETRY_IMMUTABLE")).toHaveCount(0);
  }
});
test("AI proposal queue, write and approval APIs fail closed without an authenticated tenant", async ({ request }) => {
  const queue = await request.get("/api/v1/design/proposals");
  expect(queue.status()).toBe(401);
  const proposal = await request.post("/api/v1/design/proposals", { data: { prompt: "Prepare a draft", locale: "en" } });
  expect(proposal.status()).toBe(401);
  expect(await proposal.json()).toMatchObject({ status: "unauthenticated_or_tenant_required" });
  const decision = await request.post("/api/v1/design/proposals/00000000-0000-0000-0000-000000000001/decision", { data: { decision: "approved" } });
  expect(decision.status()).toBe(401);
  expect(await decision.json()).toMatchObject({ status: "unauthenticated_or_tenant_required" });
});
test("design simulation is read-only and restricted to Sandbox", async ({ request }) => {
  const response = await request.post("/api/v1/design/proposals/simulate", { data: { prompt: "Niebieska tapicerka i monitor", locale: "pl" } });
  const environment = process.env.EXPECTED_ENVIRONMENT || "sandbox";
  if (environment === "production") {
    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ status: "demo_disabled" });
  } else if (process.env.EXPECT_DATABASE_READY === "true") {
    expect(response.status()).toBe(200);
    const payload = await response.json();
    expect(payload).toMatchObject({ mode: "demo", provider: "deterministic-demo", persistence: "none", renderer: "disabled" });
    expect(payload.validation.status).toBe("REVIEW_REQUIRED");
    expect(payload.validation.evidence.some((item) => item.code === "PRODUCT_REVISION_NOT_APPROVED")).toBeTruthy();
  } else {
    expect([404, 503]).toContain(response.status());
  }
});
test("catalogue administration remains unavailable without an authenticated platform administrator", async ({ request }) => {
  const response = await request.get("/api/v1/admin/catalogue/imports");
  expect(response.status()).toBe(403);
  expect(await response.json()).toMatchObject({ status: "admin_forbidden" });
});

test("HO-3D-01 Studio workspace renders a protected illustrative scene", async ({ page }) => {
 const response=await page.goto("/studio");expect(response?.status()).toBe(200);
 await expect(page.getByRole("heading",{name:"Design your workspace."})).toBeVisible();
 await expect(page.getByText("ILLUSTRATIVE GEOMETRY · NOT MANUFACTURER CAD")).toBeVisible();
 await expect(page.getByText("Protected geometry layer")).toBeVisible();
 await expect(page.getByRole("link",{name:"AI Design Agent",exact:true})).toHaveAttribute("href","/design-agent");
 await expect(page.getByRole("button",{name:"Save draft"})).toBeDisabled();
});
test("HO-3D-01 visual finish controls update only local scene state",async({page})=>{
 await page.goto("/studio");const ocean=page.getByRole("button",{name:"Ocean finish"});await ocean.click();
 await expect(ocean).toHaveAttribute("aria-pressed","true");await expect(page.getByText("Ocean",{exact:true}).first()).toBeVisible();
});
test("HO-3D-01 workspace remains usable on mobile",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/studio");
 await expect(page.getByRole("heading",{name:"Design your workspace."})).toBeVisible();
 await expect(page.locator(".studio-reveal").first()).toBeVisible();
});


test("HO-RESTORE-01 Voice Architect restores the five-bar HushOffice entry and text workflow",async({page})=>{
 const response=await page.goto("/voice");expect(response?.status()).toBe(200);
 await expect(page.getByText("HUSHOFFICE VOICE ARCHITECT AI")).toBeVisible();
 await expect(page.getByText("hushoffice",{exact:true})).toBeVisible();
 await expect(page.getByTestId("voice-bar")).toHaveCount(5);
 await expect(page.getByRole("link",{name:/Przejdź bezpośrednio do Studia 3D/})).toHaveAttribute("href","/studio");
 await page.getByLabel("LUB WPISZ POLECENIE").fill("Spokojna budka z naturalnym dębem");
 await expect(page.getByRole("button",{name:"Waliduj polecenie"})).toBeEnabled();
 await expect(page.getByText(/Rozpoznawanie i synteza mowy działają w przeglądarce/)).toBeVisible();
});

test("HO-VOICE-02 uses five native bars and has no SVG visualizer",async({page})=>{
 const response=await page.goto("/voice");expect(response?.status()).toBe(200);
 await expect(page.getByText("HUSHOFFICE VOICE ARCHITECT AI")).toBeVisible();
 await expect(page.getByTestId("voice-bar")).toHaveCount(5);
 await expect(page.locator("svg")).toHaveCount(0);
 await expect(page.getByRole("button",{name:"Demo sygnału"})).toBeVisible();
 await expect(page.getByLabel("LUB WPISZ POLECENIE")).toBeVisible();
});

test("HO-VOICE-02 demo animates native bars and exposes signal metrics",async({page})=>{
 await page.goto("/voice");
 const firstBar=page.getByTestId("voice-bar").nth(0);
 const initial=await firstBar.evaluate(node=>getComputedStyle(node).transform);
 await page.getByRole("button",{name:"Demo sygnału"}).click();
 await expect(page.getByText("Tryb demonstracyjny",{exact:true})).toBeVisible();
 await page.waitForTimeout(450);
 const updated=await firstBar.evaluate(node=>getComputedStyle(node).transform);
 expect(updated).not.toBe(initial);
 await expect(page.getByLabel("Metryki sygnału audio")).toBeVisible();
});

test("HO-VOICE-02 textarea has a visible keyboard focus treatment",async({page})=>{
 await page.goto("/voice");
 const prompt=page.getByLabel("LUB WPISZ POLECENIE");
 await prompt.focus();
 await expect(prompt).toBeFocused();
 const outline=await prompt.evaluate(node=>getComputedStyle(node).outlineStyle);
 expect(outline).not.toBe("none");
});

test("HO-ASSET-REGISTRY-02 workspace moves cards and persists status plus notes locally",async({page})=>{
 await page.goto("/workspace");
 await expect(page.getByRole("region",{name:"Tablica Kanban"})).toBeVisible();
 const card=page.locator(".ho-kanban-card").filter({hasText:"DEMO-1042"});
 await expect(card).toBeVisible();
 await card.getByRole("button",{name:"Przenieś →"}).click();
 await expect(page.locator(".ho-kanban-column[aria-label='Weryfikacja']").getByText("DEMO-1042")).toBeVisible();
 await page.reload();
 await expect(page.locator(".ho-kanban-column[aria-label='Weryfikacja']").getByText("DEMO-1042")).toBeVisible();
 await page.getByRole("button",{name:"Inbox i szczegóły"}).click();
 await expect(page.getByRole("heading",{name:"DEMO-1042"})).toBeVisible();
 await page.getByLabel("Dodaj notatkę lokalną").fill("Test notatki lokalnej.");
 await page.getByRole("button",{name:"Dodaj notatkę"}).click();
 await page.reload();
 await page.getByRole("button",{name:"Inbox i szczegóły"}).click();
 await expect(page.getByText("Test notatki lokalnej.")).toBeVisible();
});
test("HO-ASSET-REGISTRY-02 standalone HTML preview serves registry and local workspace",async({page})=>{
 const response=await page.goto("/ho-asset-registry-02-preview.html");
 expect(response?.status()).toBe(200);
 await expect(page.getByRole("heading",{name:"HushFree S"})).toBeVisible();
 await expect(page.getByRole("heading",{name:"HushFree M"})).toBeVisible();
 await expect(page.getByRole("heading",{name:"HushFree L"})).toBeVisible();
 await page.getByRole("button",{name:"Kanban Workspace"}).click();
 const handoffLane=page.locator(".lane[aria-label='Handoff']");
 await expect(handoffLane.locator(".task-title strong")).toHaveText("Spotkania i wideokonferencje");
 await handoffLane.getByRole("button",{name:"Przenieś →"}).click();
 await page.reload();
 await page.getByRole("button",{name:"Kanban Workspace"}).click();
 const reviewLane=page.locator(".lane[aria-label='Weryfikacja']");
 const movedCard=reviewLane.locator(".task").filter({hasText:"DEMO-1042"});
 await expect(movedCard.locator(".task-title strong")).toHaveText("Spotkania i wideokonferencje");
});
