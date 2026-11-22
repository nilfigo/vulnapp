<?php
// GET /search.php?q=…&sort=…：商品の検索。
// q と sort の順序が違っても、同じ処理で同じ結果を返す（事例：クエリの順序違い）。
// debug=1 を付けると検索条件を表示する。画面のリンクやフォームからは送られない
// （事例：画面からは送られない隠れたパラメータ）。
require_once __DIR__ . '/../src/bootstrap.php';

$q = (string) ($_GET['q'] ?? '');
$sort = ($_GET['sort'] ?? 'price') === 'name' ? 'name' : 'price';

$results = [];
foreach (ITEMS as $id => $item) {
    if ($q === '' || $q === 'juice' || str_contains($item['name'], $q)) {
        $results[$id] = $item;
    }
}
uasort($results, fn ($a, $b) => $sort === 'name' ? strcmp($a['name'], $b['name']) : $a['price'] <=> $b['price']);

page_header('検索結果');
echo '<p>「' . h($q) . '」の検索結果（' . ($sort === 'name' ? '名前順' : '価格順') . '）</p><ul>';
foreach ($results as $id => $item) {
    echo '<li><a href="/items/' . $id . '">' . h($item['name']) . '</a>（' . h((string) $item['price']) . '円）</li>';
}
echo '</ul>';
if (($_GET['debug'] ?? '') === '1') {
    echo '<pre class="debug">条件：q=' . h($q) . ' sort=' . h($sort) . ' 件数=' . count($results) . '</pre>';
}
echo "\n<!-- 開発メモ：debug=1 を付けると検索条件を表示する -->\n";
page_footer();
