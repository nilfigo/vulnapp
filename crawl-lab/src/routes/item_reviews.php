<?php
// GET /items/{id}/reviews：商品のレビュー一覧。IDがパスの途中にある。
$id = (int) $param;
$item = ITEMS[$id] ?? null;
if ($item === null) {
    not_found();
}
page_header($item['name'] . 'のレビュー');
$reviews = REVIEWS[$id] ?? [];
if ($reviews === []) {
    echo '<p>まだレビューはありません。</p>';
}
echo '<ul>';
foreach ($reviews as $review) {
    echo '<li>' . h($review) . '</li>';
}
echo '</ul><p><a href="/items/' . $id . '">商品に戻る</a></p>';
page_footer();
