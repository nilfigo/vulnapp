<?php
// POST /logout.php：ログアウト処理。
// セッションを破棄し、ログイン時に発行した X-Lab-Token もサーバ側で無効にする。
require_once __DIR__ . '/../src/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit('ログアウトは POST で送ってください。');
}
check_csrf();
if (isset($_SESSION['api_token'])) {
    revoke_api_token((string) $_SESSION['api_token']);
}
$_SESSION = [];
setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
session_destroy();
header('Location: /');
