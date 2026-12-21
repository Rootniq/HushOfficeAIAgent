from html.parser import HTMLParser
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "preview" / "index.html"
PREVIEWS = [
    ROOT / "preview" / "environment.html",
    ROOT / "preview" / "database.html",
    ROOT / "preview" / "security.html",
    ROOT / "preview" / "runtime.html",
    ROOT / "preview" / "testing.html",
    ROOT / "preview" / "governance.html",
    ROOT / "preview" / "ho-prod-01-preview.html",
    ROOT / "apps" / "web" / "public" / "ho-prod-01-preview.html",
    ROOT / "apps" / "web" / "public" / "ho-sec-02-preview.html",
    ROOT / "apps" / "web" / "public" / "ho-3d-01-preview.html",
    ROOT / "apps" / "web" / "public" / "ho-restore-01-preview.html",
    ROOT / "apps" / "web" / "public" / "ho-voice-02-preview.html",
    ROOT / "apps" / "web" / "public" / "ho-asset-registry-02-preview.html",
    ROOT / "apps" / "web" / "public" / "ho-brand-01-preview.html",
]
REQUIRED_DOCS = [
    "README.md", "ARCHITECTURE.md", "ROADMAP.md", "CHANGELOG.md",
    "DEPLOYMENT.md", "API.md", "DATABASE.md", "SECURITY.md",
    "TESTING.md", "USER_GUIDE.md", "ADMIN_GUIDE.md", "CONTRIBUTING.md",
    "LICENSE.md", "TODO.md", "DECISIONS.md", "KNOWN_ISSUES.md",
    "ENVIRONMENT_REGISTRY.md", "AUTHENTICATION.md", "GOVERNANCE.md", "ASSET_REGISTER.md", "CONFIGURATOR_WORKFLOW.md", "PRODUCT_PROFILE_HUSHFREE_M.md",
]
APP_REQUIRED_FILES = [
    "apps/web/package.json", "apps/web/next.config.mjs",
    "apps/web/playwright.config.js",
    "apps/web/src/app/layout.js", "apps/web/src/app/page.js", "apps/web/src/app/catalogue/page.js",
    "apps/web/src/app/studio/page.js", "apps/web/src/app/voice/page.js",
    "apps/web/src/components/voice-architect.js", "apps/web/src/components/voice-architect.module.css", "apps/web/public/ho-restore-01-preview.html", "apps/web/public/ho-voice-02-preview.html", "apps/web/src/components/studio-workspace.js", "apps/web/src/components/studio-scene.js", "apps/web/src/components/studio.module.css", "apps/web/src/components/studio-guardrails.js", "apps/web/src/lib/studio-guardrails.test.js", "apps/web/public/ho-3d-01-preview.html",
    "apps/web/src/components/catalogue-studio.js",
    "apps/web/src/lib/server/catalogue.js", "apps/web/src/lib/catalogue-validation.js",
    "apps/web/src/lib/catalogue-validation.test.js",
    "apps/web/src/app/api/v1/catalogue/products/route.js",
    "apps/web/src/app/api/v1/catalogue/products/[modelCode]/route.js",
    "apps/web/src/app/api/v1/admin/catalogue/imports/route.js",
    "apps/web/src/app/api/v1/admin/catalogue/imports/[batchId]/review/route.js",
    "apps/web/src/app/api/v1/admin/catalogue/assets/route.js",
    "apps/web/src/app/api/v1/admin/catalogue/assets/[assetId]/review/route.js",
    "apps/web/src/app/kiosk/page.js", "apps/web/src/app/workspace/page.js",
    "apps/web/src/app/globals.css", "apps/web/src/app/robots.js",
    "apps/web/src/app/api/health/route.js",
    "apps/web/src/app/api/health/ready/route.js",
    "apps/web/src/app/api/v1/auth/login/route.js",
    "apps/web/src/app/api/v1/auth/callback/route.js",
    "apps/web/src/app/api/v1/auth/session/route.js",
    "apps/web/src/app/api/v1/auth/logout/route.js",
    "apps/web/src/app/api/v1/tenants/active/route.js",
    "apps/web/src/app/api/v1/tenants/[tenantId]/sessions/route.js",
    "apps/web/src/components/health-panel.js",
    "apps/web/src/components/workspace-kiosk.js", "apps/web/public/asset-registry-manifest.json", "apps/web/public/ho-asset-registry-02-preview.html",
    "apps/web/src/components/auth-gate.js",
    "apps/web/public/ho-base-02-preview.html",
    "apps/web/src/lib/runtime-config.js",
    "apps/web/src/lib/runtime-config.test.js",
    "apps/web/src/lib/server/database.js",
    "apps/web/src/lib/server/oidc.js",
    "apps/web/src/lib/server/oidc.test.js",
    "apps/web/src/lib/server/auth-store.js",
    "apps/web/src/lib/server/auth-context.js",
    "apps/web/src/lib/server/auth-cookies.js",
    "apps/web/src/proxy.js",
    "apps/web/public/ho-sec-02-preview.html", "apps/web/public/ho-prod-01-preview.html",
    "database/migrations/0003_oidc_runtime_security_functions.sql", "database/migrations/0004_catalogue_governance.sql",
    "apps/web/tests/e2e/runtime.spec.js",
    "database/tests/schema-invariants.sql", "database/tests/README.md",
    "scripts/validate_pr_governance.py",
    ".github/CODEOWNERS", ".github/pull_request_template.md",
    ".github/ISSUE_TEMPLATE/bug_report.yml",
    ".github/ISSUE_TEMPLATE/feature_request.yml",
]

class PreviewParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tabs, self.panels = [], []
    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "button" and attributes.get("data-tab"):
            self.tabs.append(attributes["data-tab"])
        if tag == "section" and "panel" in attributes.get("class", "").split():
            self.panels.append(attributes.get("id"))

def check_html(path, label):
    errors = []
    if not path.exists():
        return [f"{label} is missing"]
    source = path.read_text(encoding="utf-8")
    if not source.lstrip().lower().startswith("<!doctype html>"):
        errors.append(f"{label} HTML5 doctype missing")
    if 'src="http' in source or 'href="http' in source:
        errors.append(f"{label} has external runtime dependencies")
    return errors

def main():
    errors = check_html(HTML, "preview/index.html")
    for path in PREVIEWS:
        errors.extend(check_html(path, str(path.relative_to(ROOT))))

    if HTML.exists():
        source = HTML.read_text(encoding="utf-8")
        parser = PreviewParser()
        parser.feed(source)
        if not parser.tabs:
            errors.append("No tab controls found")
        if set(parser.tabs) != set(parser.panels):
            errors.append(f"Tab/panel mismatch: tabs={parser.tabs}, panels={parser.panels}")
        for page in ("environment.html", "database.html", "security.html", "runtime.html", "testing.html", "governance.html"):
            if page not in source:
                errors.append(f"Architecture preview does not link to {page}")

    for relative_path in REQUIRED_DOCS + APP_REQUIRED_FILES:
        if not (ROOT / relative_path).exists():
            errors.append(f"Required file missing: {relative_path}")

    if errors:
        print("\n".join(f"FAIL: {error}" for error in errors))
        return 1
    print("PASS: standalone previews, governance controls, application source, tests and required documentation")
    return 0

if __name__ == "__main__":
    sys.exit(main())
