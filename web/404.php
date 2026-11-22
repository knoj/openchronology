<?php
http_response_code(404);
$page_title = 'Page Not Found — OpenChronology';
$page_desc  = 'This page could not be found on openchronology.org.';
$page_url   = 'https://openchronology.org/404.php';
$active_nav = '';
$page_head  = '<meta name="robots" content="noindex">';
include $_SERVER['DOCUMENT_ROOT'] . '/partials/header.php';
?>

<header class="page-header">
  <div class="page-header-inner">
    <span class="page-eyebrow">404</span>
    <h1 class="page-title">Page <em>not found</em></h1>
    <p class="page-lead">That address doesn&#8217;t exist, or it moved when the site switched to its current layout.</p>
  </div>
</header>

<main class="page-body" id="main">
  <section class="section">
    <div class="section-body">
      <p>Try one of these instead:</p>
      <ul>
        <li><a href="/specification.php">Specification</a> (always the latest version, currently v<?= OC_VER ?>)</li>
        <li><a href="https://schemas.openchronology.org/">Schema Registry</a></li>
        <li><a href="/ai-guide.php">AI Guide</a></li>
        <li><a href="/libraries.php">Libraries</a></li>
        <li><a href="https://chronology.studio/">Chronology Studio tools</a></li>
      </ul>
    </div>
  </section>
</main>

<?php include $_SERVER['DOCUMENT_ROOT'] . '/partials/footer.php'; ?>
