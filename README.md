# OpenChronology

An open standard for storing, sharing, and visualizing chronological data across real, historical, and fictional universes.

- **Current version:** see [`schemas.openchronology.org/index.json`](https://schemas.openchronology.org/index.json) (`latest_prerelease` / `latest_stable`)
- **Specification:** https://openchronology.org/specification.php (always the latest version)
- **Schemas:** https://schemas.openchronology.org/ (fixed versions in `/vX.Y/`, newest via `/latest/`)
- **AI Guide:** https://openchronology.org/ai-guide.php

## File family

| Extension | Purpose |
|---|---|
| `.chron` | One event per file (JSON) |
| `.chroncal` | Calendar system definition |
| `.chronverse` | Universe definition |
| `.chronpkg` | Bundle of events (zip) |
| `.chronstream` | Event feed (NDJSON) |

## Repository layout

| Folder | Deployed to |
|---|---|
| `web/` | https://openchronology.org |
| `Schemas.OpenChronology.org/` | https://schemas.openchronology.org |

## Versioned URLs

Every published version keeps permanent URLs, so tools that target an older version keep working:

| What | Current version | A specific version |
|---|---|---|
| Specification | `openchronology.org/specification.php` | `openchronology.org/spec/vX.Y/` |
| Advisory SQL schema | `openchronology.org/sql-schema.php` | `openchronology.org/spec/vX.Y/sql-schema.php` |
| JSON Schemas | `schemas.openchronology.org/latest/` | `schemas.openchronology.org/vX.Y/` |

Frozen spec pages live in `web/spec/vX.Y/` and are never edited after release, except to fix errors. Versions before v0.3 have no spec page.

## Releasing a new spec version

1. Add the new schema folder `Schemas.OpenChronology.org/vX.Y/`. Never edit a published version folder except to fix descriptions.
2. In `Schemas.OpenChronology.org/index.json`, add the version to `versions` (with `"specification_url": "https://openchronology.org/spec/vX.Y/"`) and update `latest_prerelease` (or `latest_stable`).
3. Update the `/latest/` redirect target in `Schemas.OpenChronology.org/.htaccess`.
4. Update `OC_VER` in `web/partials/version.php`.
5. Update `web/specification.php` and `web/sql-schema.php` content for the new version, including `$doc_version` at the top of each.
6. Freeze the new pages: `python3 spec/tools/freeze_spec_pages.py X.Y`. This creates `web/spec/vX.Y/`. The previous version's frozen copy now shows an "older version" notice automatically.
7. Add the previous version's frozen pages (`/spec/vPREV/` and `/spec/vPREV/sql-schema.php`) to `web/sitemap.xml`.
8. Update the AI Guide (`web/ai-guide.php`): the context block's field reference and worked example, and the example prompts, must match the new schemas. Validate the worked example against the new `core.schema.json` before publishing.
9. Refresh the spec generators: run `python3 spec/tools/sync_core_schema.py spec/<generator>.js vX.Y` for each generator in `spec/`. This updates the §9.3 registry URL and the Core schema reproduced in §9.4.
10. Tag the release: `git tag -a vX.Y -m "OpenChronology vX.Y"` then `git push --tags`.

## License

Specification, schemas, examples, and site content are licensed under [CC-BY-4.0](LICENSE). Credit "OpenChronology (openchronology.org)" when you reuse or adapt them.
