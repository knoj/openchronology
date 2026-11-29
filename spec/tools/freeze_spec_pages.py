#!/usr/bin/env python3
"""
Freeze the current spec pages as a permanent, versioned copy.

Usage (from the OpenChronology.org repo root):
    python3 spec/tools/freeze_spec_pages.py 0.4

Copies
    web/specification.php  ->  web/spec/v<version>/index.php
    web/sql-schema.php     ->  web/spec/v<version>/sql-schema.php
and adjusts each copy so that it:
  - uses /spec/v<version>/ as its canonical URL once it is no longer current
    (while it IS current, canonical stays on the live page to avoid duplicates)
  - links to its own frozen sibling page instead of the live one

Run it AFTER web/specification.php and web/sql-schema.php have been updated
for the new version (README "Releasing a new spec version").  It refuses to
overwrite an existing frozen copy: published versions do not change.
Pass --force only to repair a copy you just made by mistake.
"""
import pathlib
import re
import sys

REPO = pathlib.Path(__file__).resolve().parents[2]
WEB = REPO / "web"
SITE = "https://openchronology.org"

PAGES = [
    # (source, frozen file name, live URL, frozen URL suffix, link fixes)
    ("specification.php", "index.php", "/specification.php", "",
     []),  # its link to sql-schema.php is relative and already resolves to the frozen sibling
    ("sql-schema.php", "sql-schema.php", "/sql-schema.php", "sql-schema.php",
     [('href="specification.php"', 'href="./"')]),
]


def main():
    args = [a for a in sys.argv[1:] if a != "--force"]
    force = "--force" in sys.argv[1:]
    if len(args) != 1 or not re.fullmatch(r"\d+\.\d+", args[0]):
        sys.exit(__doc__)
    ver = args[0]
    dest = WEB / "spec" / f"v{ver}"

    for src_name, out_name, live_path, frozen_suffix, fixes in PAGES:
        src = (WEB / src_name).read_text(encoding="utf-8")
        m = re.search(r"\$doc_version\s*=\s*'([^']+)'", src)
        if not m or m.group(1) != ver:
            sys.exit(f"{src_name}: $doc_version is {m.group(1) if m else 'missing'!r}, "
                     f"expected '{ver}'. Update the live page before freezing.")

        out = dest / out_name
        if out.exists() and not force:
            sys.exit(f"{out.relative_to(REPO)} already exists. Published versions are frozen.")

        live_url = f"{SITE}{live_path}"
        frozen_url = f"{SITE}/spec/v{ver}/{frozen_suffix}"
        old = f"$page_url   = '{live_url}';"
        if src.count(old) != 1:
            sys.exit(f"{src_name}: expected exactly one line: {old}")
        new = ("require_once $_SERVER['DOCUMENT_ROOT'] . '/partials/version.php';\n"
               f"// Canonical stays on the live page while this version is current.\n"
               f"$page_url   = ($doc_version === OC_VER) ? '{live_url}' : '{frozen_url}';")
        text = src.replace(old, new)
        text = text.replace("  // Version this page documents. RELEASE STEP: update with the page content.",
                            "  // Frozen: this copy always documents v" + ver + ".")

        for a, b in fixes:
            if text.count(a) != 1:
                sys.exit(f"{src_name}: expected exactly one {a}")
            text = text.replace(a, b)

        header = (f"<?php /* FROZEN COPY of {src_name} for OpenChronology v{ver}, made by "
                  f"spec/tools/freeze_spec_pages.py. Do not edit except to fix errors. */ ?>\n")
        dest.mkdir(parents=True, exist_ok=True)
        out.write_text(header + text, encoding="utf-8")
        print(f"wrote {out.relative_to(REPO)}  (canonical when archived: {frozen_url})")


if __name__ == "__main__":
    main()
