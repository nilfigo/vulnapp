<?php
// GET /docs.php?type=…：資料の表示。type の値によって、必要な権限が変わる。
//   type=public    だれでも読める
//   type=internal  ログインが必要
//   type=admin     管理者だけ
// URLの形は同じでも、権限の確認は値ごとに違う（事例：値で必要な権限が変わる）。
require_once __DIR__ . '/../src/bootstrap.php';

$type = (string) ($_GET['type'] ?? 'public');
$doc = DOCS[$type] ?? null;
if ($doc === null) {
    not_found();
}
if ($doc['need'] !== 'none') {
    $user = require_login();
    if ($doc['need'] === 'admin' && $user['role'] !== 'admin') {
        http_response_code(403);
        page_header('権限がありません');
        echo '<p>この資料は管理者だけが読めます。</p>';
        page_footer();
        exit;
    }
}
page_header($doc['title']);
echo '<p>' . h($doc['body']) . '</p>';
$user = current_user();
echo '<ul><li><a href="/docs.php?type=public">公開資料</a></li>';
if ($user !== null) {
    echo '<li><a href="/docs.php?type=internal">社内資料</a></li>';
    if ($user['role'] === 'admin') {
        echo '<li><a href="/docs.php?type=admin">管理者資料</a></li>';
    }
}
echo '</ul>';
page_footer();
