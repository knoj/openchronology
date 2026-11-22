<?php
/**
 * OpenChronology.org: single source of truth for the current spec version.
 *
 * At release time, change OC_VER here, then update:
 *   - schemas.openchronology.org/index.json  ("latest_prerelease" / "latest_stable")
 *   - schemas.openchronology.org/.htaccess   (the /latest/ redirect target)
 *   - chronology.studio/partials/version.php (keep in sync)
 * specification.php and sql-schema.php keep their own literal version because
 * their content is tied to that version of the spec.
 */
if (!defined('OC_VER')) {
    define('OC_VER',            '0.3');
    define('OC_STATUS',         'Pre-Release');
    define('OC_SCHEMA_BASE',    'https://schemas.openchronology.org/v' . OC_VER . '/');
    define('OC_SCHEMA_LATEST',  'https://schemas.openchronology.org/latest/');
    define('OC_REGISTRY_INDEX', 'https://schemas.openchronology.org/index.json');
    define('OC_SPEC_URL',       'https://openchronology.org/specification.php');
}
