<?php
// GET /：トップページ。サイト全体の入口で、各事例へのリンクを並べる。
require_once __DIR__ . '/../src/bootstrap.php';
page_header(lang() === 'en' ? 'Top' : 'トップページ');
?>
<p>クローラや手での巡回で、どのリクエストを診断対象に残すかを考えるためのアプリです。</p>
<p id="notice">お知らせを読み込み中です。</p>

<h2>商品</h2>
<ul>
<?php foreach (ITEMS as $id => $item): ?>
  <li><a href="/items/<?= $id ?>"><?= h($item['name']) ?></a></li>
<?php endforeach; ?>
</ul>

<h2>検索</h2>
<form method="get" action="/search.php">
  <input name="q" placeholder="検索語"> <select name="sort"><option value="price">価格順</option><option value="name">名前順</option></select>
  <button type="submit">検索</button>
</form>
<ul>
  <li><a href="/search.php?q=juice&amp;sort=price">人気の検索（価格順）</a></li>
  <li><a href="/search.php?sort=price&amp;q=juice">今週の検索（価格順）</a></li>
</ul>

<h2>そのほか</h2>
<ul>
  <li><a href="/news.php?page=1&amp;utm_source=mail&amp;utm_campaign=autumn">メールで案内したお知らせ</a></li>
  <li><a href="/users/alice/profile">Aliceさんのプロフィール</a></li>
  <li><a href="/download/manual.txt">操作マニュアルをダウンロード</a></li>
  <li><a href="/terms.php?file=terms.txt">利用規約</a> ／ <a href="/terms.php?file=privacy.txt">プライバシーポリシー</a></li>
  <li><a href="/help.php#login">ログインのヘルプ</a> ／ <a href="/help.php#logout">ログアウトのヘルプ</a></li>
  <li><a href="/?lang=en">English</a></li>
</ul>
<?php
page_footer();
