# OpenChronology

An open standard for storing, sharing, and visualizing chronological data across real, historical, and fictional universes.

- **Current version:** see [`schemas.openchronology.org/index.json`](https://schemas.openchronology.org/index.json) (`latest_prerelease` / `latest_stable`)
- **Specification:** https://openchronology.org/specification.php (always the latest version)
- **Schemas:** https://schemas.openchronology.org/ (fixed versions in `/vX.Y/`, newest via `/latest/`)
- **AI Guide:** https://openchronology.org/ai-guide.php
- **Tools:** https://chronology.studio/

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

## Releasing a new spec version

1. Add the new schema folder `Schemas.OpenChronology.org/vX.Y/`. Never edit a published version folder except to fix descriptions.
2. Update `latest_prerelease` (or `latest_stable`) in `Schemas.OpenChronology.org/index.json`.
3. Update the `/latest/` redirect target in `Schemas.OpenChronology.org/.htaccess`.
4. Update `OC_VER` in `web/partials/version.php` and in chronology.studio's `partials/version.php`.
5. Update `web/specification.php` and `web/sql-schema.php` content for the new version.
6. Tag the release: `git tag -a vX.Y -m "OpenChronology vX.Y"` then `git push --tags`.

## License

Specification, schemas, examples, and site content are licensed under [CC-BY-4.0](LICENSE). Credit "OpenChronology (openchronology.org)" when you reuse or adapt them.
