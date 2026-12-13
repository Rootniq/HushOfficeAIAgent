#!/usr/bin/env python3
"""Static guard for PostgreSQL dollar-quoted function bodies in repository SQL."""
from collections import Counter
from pathlib import Path
import re
import sys

TAG = re.compile(r"\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$")
BAD_PLP = re.compile(
    r"(?is)\bLANGUAGE\s+plpgsql\b.{0,500}?\bAS\s+\$(?!\$|[A-Za-z_][A-Za-z0-9_]*\$)"
)

failed = False
sql_files = sorted(Path("database").rglob("*.sql"))
for path in sql_files:
    source = path.read_text(encoding="utf-8")
    errors = []
    if BAD_PLP.search(source):
        errors.append("invalid PL/pgSQL dollar-quote opener after AS")
    tags = Counter(TAG.findall(source))
    for tag, count in tags.items():
        if count % 2:
            errors.append(f"unbalanced delimiter {tag} ({count} occurrences)")
    if errors:
        failed = True
        for error in errors:
            print(f"FAIL {path}: {error}")
    else:
        print(f"PASS {path}")
if failed:
    sys.exit(1)
print(f"Validated dollar-quote delimiters in {len(sql_files)} SQL files.")
