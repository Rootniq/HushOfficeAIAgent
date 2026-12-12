import json
import os
import re
import sys

event_path = os.environ.get("GITHUB_EVENT_PATH")
if not event_path:
    print("SKIP: no GitHub event payload")
    sys.exit(0)

with open(event_path, encoding="utf-8") as handle:
    event = json.load(handle)

pr = event.get("pull_request")
if not pr:
    print("SKIP: not a pull request event")
    sys.exit(0)

errors = []
title = pr.get("title", "")
head_ref = (pr.get("head") or {}).get("ref", "")
body = pr.get("body") or ""

if not title.startswith("HO-"):
    errors.append("PR title must begin with the chapter ID (HO-...).")
if not head_ref.startswith("ho-"):
    errors.append("Feature branch must use the ho- chapter prefix.")

for heading in ("## Chapter", "## Scope", "## Validation", "## Merge decision"):
    if heading not in body:
        errors.append(f"PR body is missing required section: {heading}")

preview = re.search(r"^Preview URL:\s*(https://\S+)", body, re.MULTILINE)
if not preview or "PENDING" in preview.group(1).upper():
    errors.append("PR body must include a final Preview URL: https://...")

if errors:
    print("\n".join(f"FAIL: {error}" for error in errors))
    sys.exit(1)

print(f"PASS: chapter governance metadata for {title} ({head_ref})")
