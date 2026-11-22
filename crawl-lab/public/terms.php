<?php
// GET /terms.php?file=…：規約などの文書を表示する。値がファイル名のパラメータ
// （事例：値がURLやファイル名のパラメータ）。決められた名前だけを受け付け、実在のファイルは読まない。
require_once __DIR__ . '/../src/bootstrap.php';

$file = (string) ($_GET['file'] ?? '');
if (!isset(TERMS_FILES[$file])) {
    not_found();
}
page_header('文書：' . $file);
echo '<pre>' . h(TERMS_FILES[$file]) . '</pre>';
page_footer();
