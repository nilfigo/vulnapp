<?php
// GET /mypage.php：ログインした利用者のページ。
// 注文一覧とプロフィールの更新は、JavaScriptが X-Lab-Token ヘッダを付けてAPIを呼ぶ。
require_once __DIR__ . '/../src/bootstrap.php';
$user = require_login();
page_header('マイページ');
?>
<p>ようこそ、<?= h($user['display_name']) ?>さん（権限：<?= h($user['role']) ?>）。</p>
<div id="app" data-token="<?= h((string) ($_SESSION['api_token'] ?? '')) ?>">
  <h2>注文</h2>
  <ul id="orders"><li>読み込み中です。</li></ul>
  <h2>表示名の変更</h2>
  <form id="profile-form">
    <input name="display_name" value="<?= h($user['display_name']) ?>">
    <button type="submit">保存</button>
  </form>
  <p id="profile-result"></p>
</div>
<?php
page_footer();
