<?php
// GET /api/notice?_=時刻：トップページのJavaScriptが呼ぶ。認証は不要。
// _ はキャッシュを避けるために毎回変わる値で、サーバは読んでいない。
json_response(200, ['notice' => NEWS[1][0]]);
