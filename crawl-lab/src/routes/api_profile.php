<?php
// POST /api/profile：プロフィールの更新。X-Lab-Token ヘッダが必要。
// 画面のフォームは display_name だけを送るが、サーバは role も受け付けてしまう
// （事例：画面からは送られない隠れたパラメータ）。
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    json_response(405, ['error' => 'POST で送ってください']);
}
$user = api_user();
if ($user === null) {
    json_response(401, ['error' => 'X-Lab-Token ヘッダが必要です']);
}
$input = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($input)) {
    json_response(400, ['error' => 'JSON で送ってください']);
}
$profiles = store_load('profiles');
$profile = $profiles[$user['username']] ?? [];
foreach (['display_name', 'role'] as $key) {
    if (isset($input[$key]) && is_string($input[$key]) && $input[$key] !== '') {
        $profile[$key] = mb_substr($input[$key], 0, 40);
    }
}
$profiles[$user['username']] = $profile;
store_save('profiles', $profiles);
$updated = find_user($user['username']);
json_response(200, ['display_name' => $updated['display_name'], 'role' => $updated['role']]);
