<?php
// GET /users/{name}/profile：利用者の公開プロフィール。利用者名がパスの途中にある。
$user = find_user((string) $param);
if ($user === null) {
    not_found();
}
page_header($user['display_name'] . 'さんのプロフィール');
echo '<p>利用者名：' . h($user['username']) . '</p>';
page_footer();
