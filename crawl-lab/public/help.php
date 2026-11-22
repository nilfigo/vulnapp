<?php
// GET /help.php：ヘルプ。#login や #logout はページ内の位置を指すだけで、
// サーバには送られない（リクエストは1種類）。
require_once __DIR__ . '/../src/bootstrap.php';
page_header('ヘルプ');
?>
<h2 id="login">ログイン</h2>
<p>ログイン画面で利用者名とパスワードを入れます。</p>
<h2 id="logout">ログアウト</h2>
<p>画面の上にあるボタンでログアウトします。ログアウトすると、APIのトークンも使えなくなります。</p>
<?php
page_footer();
