<?php
// GET /api/orders：自分の注文一覧。X-Lab-Token ヘッダが必要。
$user = api_user();
if ($user === null) {
    json_response(401, ['error' => 'X-Lab-Token ヘッダが必要です']);
}
$orders = [];
foreach (ORDERS[$user['username']] ?? [] as $id => $order) {
    $orders[] = ['id' => $id, 'item' => ITEMS[$order['item']]['name'], 'qty' => $order['qty']];
}
json_response(200, ['orders' => $orders]);
