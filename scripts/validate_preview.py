from html.parser import HTMLParser
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "preview" / "index.html"
ENV_HTML = ROOT / "preview" / "environment.html"
DB_HTML = ROOT / "preview" / "database.html"
SEC_HTML = ROOT / "preview" / "security.html"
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

def main():
    errors = []
    if not HTML.exists():
        errors.append("preview/index.html is missing")
    else:
        source = HTML.read_text(encoding="utf-8")
        parser = PreviewParser()
        parser.feed(source)
        if not source.lstrip().lower().startswith("<!doctype html>"):
            errors.append("HTML5 doctype missing")
        if not parser.tabs:
            errors.append("No tab controls found")
        if set(parser.tabs) != set(parser.panels):
            errors.append(f"Tab/panel mismatch: tabs={parser.tabs}, panels={parser.panels}")
        if parser.external_refs:
            errors.append(f"External runtime dependencies found: {parser.external_refs}")
        if "environment.html" not in source:
            errors.append("Architecture preview does not link to environment preview")

    if not ENV_HTML.exists():
        errors.append("preview/environment.html is missing")
    if not DB_HTML.exists():
        errors.append("preview/database.html is missing")
    if not SEC_HTML.exists():
        errors.append("preview/security.html is missing")
    else:
        env_source = ENV_HTML.read_text(encoding="utf-8")
        if not env_source.lstrip().lower().startswith("<!doctype html>"):
            errors.append("Environment preview HTML5 doctype missing")
        if "DATABASE_URL" not in env_source or "hushoffice_sandbox_app" not in env_source:
            errors.append("Environment preview is missing expected environment state")
        if "src=\"http" in env_source or "href=\"http" in env_source:
            errors.append("Environment preview has external runtime dependencies")

    for doc in REQUIRED_DOCS:
        if not (ROOT / doc).exists():
            errors.append(f"Required documentation missing: {doc}")

    if errors:
        print("\n".join(f"FAIL: {error}" for error in errors))
        return 1
    print("PASS: architecture, environment and database previews plus required documentation")
    return 0

if __name__ == "__main__":
    sys.exit(main())
