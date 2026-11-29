<?php
/**
 * OpenChronology.org — shared footer partial
 *
 * Closes <main>, renders <footer>, injects the mobile nav toggle script,
 * and closes </body></html>.
 *
 * Usage: include at the very end of every page, after all <main> content:
 *   <?php include $_SERVER['DOCUMENT_ROOT'] . '/partials/footer.php'; ?>
 *
 * If a page needs page-specific JavaScript, set $page_scripts before including:
 *   $page_scripts = '<script>/* page-specific JS *\/</script>';
 *   include $_SERVER['DOCUMENT_ROOT'] . '/partials/footer.php';
 */

$page_scripts = $page_scripts ?? '';
?>

<!-- ═══ FOOTER ════════════════════════════════════════════════════════════ -->
<footer class="site-footer">
  <div class="footer-inner">
    <div>
      <a href="/" class="footer-brand">
        <span class="footer-brand-dot" aria-hidden="true"></span>
        OpenChronology
      </a>
      <p class="footer-tagline">An open standard for chronological data.<br>CC-BY-4.0 &nbsp;&#183;&nbsp; Spec v<?= OC_VER ?> <?= OC_STATUS ?></p>
    </div>
    <ul class="footer-links">
      <li><a href="/specification.php">Specification</a></li>
      <li><a href="https://schemas.openchronology.org" target="_blank" rel="noopener">Schemas</a></li>
      <li><a href="/libraries.php">Libraries</a></li>
      <li><a href="/working-group.php">Working Group</a></li>
      <li><a href="/ai-guide.php">AI Guide</a></li>
      <li><a href="https://chronology.studio" target="_blank" rel="noopener">Chronology Studio</a></li>
      <li><a href="https://github.com/knoj/openchronology" target="_blank" rel="noopener">GitHub</a></li>
    </ul>
    <p class="footer-copy">
      OpenChronology is an open standard published under the Creative Commons Attribution 4.0 International License.
    </p>
  </div>
</footer>


<!-- ═══ SCRIPTS ═══════════════════════════════════════════════════════════ -->
<script>
// ── Keyboard access to scrollable regions (WCAG 2.1.1) ─────────────────────
// Tables and code blocks that scroll sideways get tabindex="0" so keyboard
// users can scroll them; the attribute is removed again when they stop scrolling.
(function () {
  var sel = 'pre, .table-wrap, .spec-table-wrap, .vocab-table-wrap';
  function update() {
    document.querySelectorAll(sel).forEach(function (el) {
      var scrolls = el.scrollWidth > el.clientWidth + 1;
      if (scrolls && !el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('data-oc-scroll', '');
      } else if (!scrolls && el.hasAttribute('data-oc-scroll')) {
        el.removeAttribute('tabindex');
        el.removeAttribute('data-oc-scroll');
      }
    });
  }
  document.addEventListener('DOMContentLoaded', update);
  window.addEventListener('load', update);
  window.addEventListener('resize', update);
})();

// ── Mobile nav toggle ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.getElementById('navToggle');
  var links  = document.getElementById('navLinks');
  if (!toggle || !links) return;

  toggle.addEventListener('click', function () {
    var isOpen = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
});
</script>

<?= $page_scripts ?>

</body>
</html>
