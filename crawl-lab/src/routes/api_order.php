<?php
// GET /api/orders/{id}：注文の詳細。X-Lab-Token ヘッダが必要で、IDはパスの中にある。
// 自分の注文だけを返す。
$user = api_user();
if ($user === null) {
    json_response(401, ['error' => 'X-Lab-Token ヘッダが必要です']);
}
$id = (int) $param;
$order = ORDERS[$user['username']][$id] ?? null;
if ($order === null) {
    json_response(404, ['error' => '注文が見つかりません']);
}
json_response(200, ['id' => $id, 'item' => ITEMS[$order['item']]['name'], 'qty' => $order['qty']]);
