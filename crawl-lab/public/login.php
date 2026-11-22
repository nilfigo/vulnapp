<?php
// GET /login.php：ログイン画面。POST /login.php：ログイン処理。
// next は、ログイン後に戻る先のパス（事例：値がURLのパラメータ）。
require_once __DIR__ . '/../src/bootstrap.php';

function safe_next(string $next): string
{
    // 同じサイトの中のパスだけを受け付ける
    return (str_starts_with($next, '/') && !str_starts_with($next, '//')) ? $next : '/mypage.php';
}

$next = safe_next((string) ($_GET['next'] ?? $_POST['next'] ?? '/mypage.php'));
$error = '';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    check_csrf();
    $username = (string) ($_POST['username'] ?? '');
    $password = (string) ($_POST['password'] ?? '');
    $user = USERS[$username] ?? null;
    if ($user !== null && hash_equals($user['password'], $password)) {
        session_regenerate_id(true);
        $_SESSION['username'] = $username;
        $_SESSION['api_token'] = issue_api_token($username);
        header('Location: ' . $next);
        exit;
    }
    $error = '利用者名かパスワードが違います。';
}

page_header('ログイン');
if ($error !== '') {
    echo '<p class="error">' . h($error) . '</p>';
}
?>
<form method="post" action="/login.php">
  <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
  <input type="hidden" name="next" value="<?= h($next) ?>">
  <label>利用者名 <input name="username" autocomplete="username"></label>
  <label>パスワード <input name="password" type="password" autocomplete="current-password"></label>
  <button type="submit">ログイン</button>
</form>
<p>学習用のアカウント：alice / alice-pass、bob / bob-pass、admin / admin-pass</p>
<?php
page_footer();
