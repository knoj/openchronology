<?php
/**
 * OpenChronology.org: spec version banner and version list.
 *
 * Include inside the title block of specification.php, sql-schema.php,
 * and their frozen copies in /spec/vX.Y/.
 *
 * Variables (set before including):
 *   $doc_version  version this page documents, e.g. '0.3'  (required)
 *   $doc_page     'spec' or 'sql'                           (default 'spec')
 *
 * Shows a notice when $doc_version is not the current OC_VER, then a list of
 * every version that has a frozen copy in /spec/vX.Y/. The list is built from
 * the folders on disk, so publishing a new frozen copy updates it everywhere.
 */
require_once __DIR__ . '/version.php';

$doc_page = $doc_page ?? 'spec';

if (!function_exists('_oc_spec_url')) {
    function _oc_spec_url(string $ver, string $page): string {
        if ($ver === OC_VER) {
            return $page === 'sql' ? '/sql-schema.php' : '/specification.php';
        }
        return '/spec/v' . $ver . '/' . ($page === 'sql' ? 'sql-schema.php' : '');
    }
}

$_oc_versions = [];
foreach (glob($_SERVER['DOCUMENT_ROOT'] . '/spec/v*', GLOB_ONLYDIR) ?: [] as $_oc_dir) {
    if (preg_match('/v(\d+\.\d+)$/', $_oc_dir, $_oc_m) && is_file($_oc_dir . '/index.php')) {
        $_oc_versions[] = $_oc_m[1];
    }
}
if (!in_array(OC_VER, $_oc_versions, true)) {
    $_oc_versions[] = OC_VER;
}
usort($_oc_versions, 'version_compare');
$_oc_versions = array_reverse($_oc_versions);
?>
<?php if ($doc_version !== OC_VER): ?>
        <div class="callout callout--note" role="note" style="margin-bottom:1.5rem;">
          <div class="callout-icon" aria-hidden="true">&#9432;</div>
          <div class="callout-body"><strong>Older version.</strong>
            You are viewing version <?= htmlspecialchars($doc_version) ?>. The current version is
            <a href="<?= _oc_spec_url(OC_VER, $doc_page) ?>">v<?= OC_VER ?></a>.
            This page is kept unchanged for tools and files that use v<?= htmlspecialchars($doc_version) ?>.</div>
        </div>
<?php endif; ?>
<?php if (count($_oc_versions) > 1): ?>
        <p class="spec-versions" style="font-size:13px;color:var(--ink-mid);margin:0 0 1rem;">
          Versions:
<?php foreach ($_oc_versions as $_oc_i => $_oc_v): ?>
          <?= $_oc_i ? '&#183;' : '' ?>
<?php if ($_oc_v === $doc_version): ?>
          <strong>v<?= $_oc_v ?><?= $_oc_v === OC_VER ? ' (current)' : '' ?></strong>
<?php else: ?>
          <a href="<?= _oc_spec_url($_oc_v, $doc_page) ?>">v<?= $_oc_v ?><?= $_oc_v === OC_VER ? ' (current)' : '' ?></a>
<?php endif; ?>
<?php endforeach; ?>
        </p>
<?php endif; ?>
