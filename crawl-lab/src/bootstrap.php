<?php
// クローリング検証用アプリ（crawl-lab）の共通処理。
// 学習用・ローカル限定。127.0.0.1 以外には公開しないこと。

declare(strict_types=1);

require_once __DIR__ . '/data.php';

session_name('CRAWLLAB_SESSION');
session_set_cookie_params([
    'path' => '/',
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

// ---- 状態の保存 ----
// PHPの組み込みサーバはリクエストごとに状態を持たないため、
// ログインで発行したAPIトークンや、記事の削除・プロフィールの変更は
// コンテナ内の一時ファイルに保存する。コンテナを作り直せば消える。

function store_path(string $name): string
{
    $dir = sys_get_temp_dir() . '/crawl-lab';
    if (!is_dir($dir)) {
        mkdir($dir, 0700, true);
    }
    return $dir . '/' . $name . '.json';
}

function store_load(string $name, array $default = []): array
{
    $path = store_path($name);
    if (!is_file($path)) {
        return $default;
    }
    $data = json_decode((string) file_get_contents($path), true);
    return is_array($data) ? $data : $default;
}

function store_save(string $name, array $data): void
{
    file_put_contents(store_path($name), json_encode($data, JSON_UNESCAPED_UNICODE), LOCK_EX);
}

// ---- 利用者 ----

function find_user(string $username): ?array
{
    $user = USERS[$username] ?? null;
    if ($user === null) {
        return null;
    }
    // プロフィールAPIで変更された表示名と権限を反映する（事例：隠れたパラメータ）
    $profiles = store_load('profiles');
    $override = $profiles[$username] ?? [];
    return array_merge($user, ['username' => $username], $override);
}

function current_user(): ?array
{
    $username = $_SESSION['username'] ?? null;
    return is_string($username) ? find_user($username) : null;
}

function require_login(): array
{
    $user = current_user();
    if ($user === null) {
        header('Location: /login.php?next=' . rawurlencode($_SERVER['REQUEST_URI'] ?? '/'));
        exit;
    }
    return $user;
}

// ---- CSRFトークン ----

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return $_SESSION['csrf'];
}

function check_csrf(): void
{
    $sent = $_POST['csrf'] ?? '';
    if (!is_string($sent) || !hash_equals(csrf_token(), $sent)) {
        http_response_code(400);
        exit('不正なリクエストです（CSRFトークンが一致しません）。');
    }
}

// ---- 認証用ヘッダ X-Lab-Token ----
// ログインのたびに発行し、ログアウトで無効にする。

function issue_api_token(string $username): string
{
    $token = bin2hex(random_bytes(20));
    $tokens = store_load('tokens');
    $tokens[$token] = $username;
    store_save('tokens', $tokens);
    return $token;
}

function revoke_api_token(string $token): void
{
    $tokens = store_load('tokens');
    unset($tokens[$token]);
    store_save('tokens', $tokens);
}

function api_user(): ?array
{
    $token = $_SERVER['HTTP_X_LAB_TOKEN'] ?? '';
    if (!is_string($token) || $token === '') {
        return null;
    }
    $username = store_load('tokens')[$token] ?? null;
    return is_string($username) ? find_user($username) : null;
}

function json_response(int $status, array $body): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// ---- 画面の部品 ----

function h(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
}

// 事例：表示言語だけを切り替えるパラメータ（?lang=en）
function lang(): string
{
    return (($_GET['lang'] ?? '') === 'en') ? 'en' : 'ja';
}

function page_header(string $title): void
{
    $user = current_user();
    $siteName = lang() === 'en' ? 'Crawl Lab' : 'クローリング検証ラボ';
    echo '<!doctype html><html lang="' . lang() . '"><head><meta charset="utf-8">';
    echo '<meta name="viewport" content="width=device-width, initial-scale=1">';
    echo '<title>' . h($title) . ' | ' . h($siteName) . '</title>';
    echo '<link rel="stylesheet" href="/assets/style.css"></head><body>';
    echo '<header><a href="/" class="brand"><img src="/assets/logo.svg" alt="" width="24" height="24"> ' . h($siteName) . '</a><nav>';
    echo '<a href="/article.php?view=list">記事</a> <a href="/news.php?page=1">お知らせ</a> <a href="/docs.php?type=public">資料</a> <a href="/help.php">ヘルプ</a> ';
    if ($user !== null) {
        echo '<a href="/mypage.php">マイページ（' . h($user['display_name']) . '）</a> ';
        echo '<form method="post" action="/logout.php" class="inline"><input type="hidden" name="csrf" value="' . h(csrf_token()) . '"><button type="submit">ログアウト</button></form>';
    } else {
        echo '<a href="/login.php">ログイン</a>';
    }
    echo '</nav></header><main><h1>' . h($title) . '</h1>';
}

function page_footer(): void
{
    echo '</main><footer>学習用・ローカル限定のアプリです。127.0.0.1 以外には公開しないでください。</footer>';
    echo '<script src="/assets/app.js"></script></body></html>';
}

function not_found(): void
{
    http_response_code(404);
    page_header('見つかりません');
    echo '<p>指定されたページはありません。</p>';
    page_footer();
    exit;
}
