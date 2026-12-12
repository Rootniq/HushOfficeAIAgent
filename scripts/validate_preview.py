from html.parser import HTMLParser
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "preview" / "index.html"
ENV_HTML = ROOT / "preview" / "environment.html"
DB_HTML = ROOT / "preview" / "database.html"
SEC_HTML = ROOT / "preview" / "security.html"
RUNTIME_HTML = ROOT / "preview" / "runtime.html"
REQUIRED_DOCS = [
    "README.md", "ARCHITECTURE.md", "ROADMAP.md", "CHANGELOG.md",
    "DEPLOYMENT.md", "API.md", "DATABASE.md", "SECURITY.md",
    "TESTING.md", "USER_GUIDE.md", "ADMIN_GUIDE.md", "CONTRIBUTING.md",
    "LICENSE.md", "TODO.md", "DECISIONS.md", "KNOWN_ISSUES.md",
    "ENVIRONMENT_REGISTRY.md", "AUTHENTICATION.md",
]

class PreviewParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tabs, self.panels, self.external_refs = [], [], []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "button" and a.get("data-tab"):
            self.tabs.append(a["data-tab"])
        if tag == "section" and "panel" in a.get("class", "").split():
            self.panels.append(a.get("id"))
        for key in ("src", "href"):
            value = a.get(key, "")
            if value.startswith(("http://", "https://")) and (tag == "script" or (tag == "link" and key == "href")):
                self.external_refs.append(value)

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
    errors = []
    errors.extend(check_html(HTML, "preview/index.html"))
    errors.extend(check_html(ENV_HTML, "preview/environment.html"))
    errors.extend(check_html(DB_HTML, "preview/database.html"))
    errors.extend(check_html(SEC_HTML, "preview/security.html"))
    errors.extend(check_html(RUNTIME_HTML, "preview/runtime.html"))

    if HTML.exists():
        source = HTML.read_text(encoding="utf-8")
        parser = PreviewParser()
        parser.feed(source)
        if not parser.tabs:
            errors.append("No tab controls found")
        if set(parser.tabs) != set(parser.panels):
            errors.append(f"Tab/panel mismatch: tabs={parser.tabs}, panels={parser.panels}")
        for page in ("environment.html", "database.html", "security.html", "runtime.html"):
            if page not in source:
                errors.append(f"Architecture preview does not link to {page}")

    if ENV_HTML.exists():
        env_source = ENV_HTML.read_text(encoding="utf-8")
        if "DATABASE_URL" not in env_source or "hushoffice_sandbox_app" not in env_source:
            errors.append("Environment preview is missing expected environment state")
    if DB_HTML.exists():
        db_source = DB_HTML.read_text(encoding="utf-8")
        if "38" not in db_source or "20" not in db_source or "0002_auth_sessions_invitations" not in db_source:
            errors.append("Database preview is missing current schema state")
    if RUNTIME_HTML.exists():
        runtime_source = RUNTIME_HTML.read_text(encoding="utf-8")
        if "/api/health/ready" not in runtime_source or "NODE 22" not in runtime_source:
            errors.append("Runtime preview is missing the current runtime contract")
    if SEC_HTML.exists():
        sec_source = SEC_HTML.read_text(encoding="utf-8")
        if "OIDC" not in sec_source or "auth_sessions" not in sec_source:
            errors.append("Security preview is missing authentication state")

    for doc in REQUIRED_DOCS:
        if not (ROOT / doc).exists():
            errors.append(f"Required documentation missing: {doc}")

    if errors:
        print("\n".join(f"FAIL: {error}" for error in errors))
        return 1
    print("PASS: architecture, environment, database and security previews plus required documentation")
    return 0

if __name__ == "__main__":
    sys.exit(main())
