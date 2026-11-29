#!/usr/bin/env python3
"""
Sync spec §9.3 (schema registry URL) and §9.4 (reproduced Core JSON Schema)
in a spec generator with a published schema folder.

Usage (from the OpenChronology.org repo root):
    python3 spec/tools/sync_core_schema.py spec/openchron_v04_draft.js v0.3

Arguments:
    generator   path to an openchron_*.js spec generator
    version     schema folder under Schemas.OpenChronology.org/, e.g. v0.3

The script:
  - replaces the URL in the §9.3 "JSON Schemas at:" paragraph with
    https://schemas.openchronology.org/<version>/
  - replaces the code block after the §9.4 "The normative Core JSON Schema"
    paragraph with the contents of Schemas.OpenChronology.org/<version>/core.schema.json
  - keeps the generator's line endings (LF or CRLF)
  - writes the file in place and prints what changed

Run it for every generator when a new schema version is released
(see README "Releasing a new spec version").
"""
import json
import pathlib
import re
import sys

REPO = pathlib.Path(__file__).resolve().parents[2]
URL_RE = re.compile(r'(JSON Schemas at: )https://schemas\.openchronology\.org/v\d+\.\d+/')
MARKER_94 = 'p("The normative Core JSON Schema. Covers Tier 1 requirements."),'


def template_literal(text):
    """Escape text for a JavaScript template literal."""
    return text.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    gen = pathlib.Path(sys.argv[1])
    version = sys.argv[2]
    if not re.fullmatch(r"v\d+\.\d+", version):
        sys.exit(f"version must look like v0.3, got {version!r}")

    schema_path = REPO / "Schemas.OpenChronology.org" / version / "core.schema.json"
    schema_text = schema_path.read_text(encoding="utf-8").strip("\n")
    schema = json.loads(schema_text)  # fail early if the schema is not valid JSON
    sv = schema["properties"]["meta"]["properties"]["schema_version"].get("const")

    with open(gen, encoding="utf-8", newline="") as fh:
        src = fh.read()
    nl = "\r\n" if "\r\n" in src else "\n"
    src_lf = src.replace("\r\n", "\n")

    # §9.3 registry URL
    new, n_url = URL_RE.subn(rf"\g<1>https://schemas.openchronology.org/{version}/", src_lf)
    if n_url != 1:
        sys.exit(f"expected 1 §9.3 schema URL, found {n_url}")

    # §9.4 reproduced schema
    i = new.find(MARKER_94)
    if i < 0:
        sys.exit("§9.4 marker paragraph not found")
    start = new.index("...code(`", i) + len("...code(`")
    end = new.index("`),", start)
    new = new[:start] + template_literal(schema_text) + new[end:]

    with open(gen, "w", encoding="utf-8", newline="") as fh:
        fh.write(new.replace("\n", nl))
    print(f"{gen}: §9.3 URL -> {version}; §9.4 <- {schema_path.relative_to(REPO)} "
          f"(schema_version const {sv!r}, {len(schema_text)} chars)")


if __name__ == "__main__":
    main()
