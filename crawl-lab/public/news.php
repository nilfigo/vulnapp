<?php
// GET /news.php?page=N：お知らせの一覧。page はページ番号。
// utm_source や utm_campaign は、メールなどから来たことを示す計測用の値で、
// サーバは読んでいない（事例：表示に効かない飾りのパラメータ）。
require_once __DIR__ . '/../src/bootstrap.php';

$page = max(1, min(count(NEWS), (int) ($_GET['page'] ?? 1)));
page_header('お知らせ（' . $page . 'ページ目）');
echo '<ul>';
foreach (NEWS[$page] as $line) {
    echo '<li>' . h($line) . '</li>';
}
echo '</ul><p>';
foreach (array_keys(NEWS) as $p) {
    echo $p === $page ? '<strong>' . $p . '</strong> ' : '<a href="/news.php?page=' . $p . '">' . $p . '</a> ';
}
echo '</p>';
page_footer();
