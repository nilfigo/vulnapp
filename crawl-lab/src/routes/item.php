<?php
// GET /items/{id}：商品の詳細。IDはパスの中にある。
$id = (int) $param;
$item = ITEMS[$id] ?? null;
if ($item === null) {
    not_found();
}
page_header($item['name']);
echo '<p>価格：' . h((string) $item['price']) . '円</p>';
echo '<p><a href="/items/' . $id . '/reviews">この商品のレビューを読む</a></p>';
page_footer();
