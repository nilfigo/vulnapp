<?php
// 固定の教材データ。パスワードはローカルの学習用で、ほかでは使わないこと。

declare(strict_types=1);

const USERS = [
    'alice' => ['password' => 'alice-pass', 'display_name' => 'Alice', 'role' => 'user'],
    'bob'   => ['password' => 'bob-pass',   'display_name' => 'Bob',   'role' => 'user'],
    'admin' => ['password' => 'admin-pass', 'display_name' => '管理者', 'role' => 'admin'],
];

const ITEMS = [
    1 => ['name' => 'りんごジュース', 'price' => 300],
    2 => ['name' => 'オレンジジュース', 'price' => 320],
    3 => ['name' => 'ぶどうジュース', 'price' => 350],
];

const REVIEWS = [
    1 => ['おいしい', '甘さがちょうどよい'],
    2 => ['すっきりした味'],
    3 => [],
];

const ARTICLES = [
    1 => ['title' => 'クローラの仕組み', 'body' => 'リンクをたどってURLを集めます。'],
    2 => ['title' => 'パラメータの読み方', 'body' => '名前と値が何を表しているかを考えます。'],
    3 => ['title' => '対象一覧の作り方', 'body' => '見つけた経路も書き残します。'],
];

const DOCS = [
    'public'   => ['title' => '公開資料', 'body' => 'だれでも読める利用案内です。', 'need' => 'none'],
    'internal' => ['title' => '社内資料', 'body' => 'ログインした利用者向けの手順書です。', 'need' => 'login'],
    'admin'    => ['title' => '管理者資料', 'body' => '管理者だけが読める運用メモです。', 'need' => 'admin'],
];

const TERMS_FILES = [
    'terms.txt'   => "利用規約\n本アプリは学習用です。",
    'privacy.txt' => "プライバシーポリシー\n個人情報は保存しません。",
];

const DOWNLOADS = [
    'manual.txt'  => "操作マニュアル\n1. ログインします。\n2. マイページを開きます。",
    'release.txt' => "リリースノート\n初版を公開しました。",
];

const ORDERS = [
    'alice' => [101 => ['item' => 1, 'qty' => 2], 102 => ['item' => 3, 'qty' => 1]],
    'bob'   => [201 => ['item' => 2, 'qty' => 5]],
    'admin' => [],
];

const NEWS = [
    1 => ['新しい記事を公開しました', 'ヘルプを更新しました'],
    2 => ['メンテナンスのお知らせ'],
    3 => ['サービスを開始しました'],
];
