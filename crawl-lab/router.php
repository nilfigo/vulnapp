<?php
// PHP組み込みサーバのルータ。
// 実在するファイル（.php と静的ファイル）はそのまま返し、
// パスの中にパラメータを含むURLだけをここで振り分ける。

declare(strict_types=1);

$path = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if ($path === '/' || is_file(__DIR__ . '/public' . $path)) {
    return false;
}

require_once __DIR__ . '/src/bootstrap.php';

$routes = [
    // 事例：URLの途中のパスにパラメータが含まれる
    '#^/items/(\d+)$#'                => 'item.php',
    '#^/items/(\d+)/reviews$#'        => 'item_reviews.php',
    '#^/users/([a-z]+)/profile$#'     => 'user_profile.php',
    // 事例：ファイル名に見えるパスがパラメータになっている
    '#^/download/([A-Za-z0-9._-]+)$#' => 'download.php',
    // 事例：認証用の特殊なリクエストヘッダ（X-Lab-Token）を送るAPI
    '#^/api/notice$#'                 => 'api_notice.php',
    '#^/api/orders$#'                 => 'api_orders.php',
    '#^/api/orders/(\d+)$#'           => 'api_order.php',
    '#^/api/profile$#'                => 'api_profile.php',
];

foreach ($routes as $pattern => $handler) {
    if (preg_match($pattern, $path, $m)) {
        $param = $m[1] ?? null;
        require __DIR__ . '/src/routes/' . $handler;
        return true;
    }
}

not_found();
