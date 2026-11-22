# crawl-lab：クローリング検証用アプリ

クローラや手での巡回で集めたリクエストのうち、どれを診断対象として残すかを考えるための学習用アプリです。PHPの組み込みサーバで動き、データベースは使いません。

学習用・ローカル限定です。`127.0.0.1` 以外には公開しないでください。`/api/profile` には、画面から送られない `role` を受け付けてしまう不備を意図的に入れています。

## 起動と停止

```bash
cd crawl-lab
docker compose up -d --build
```

ブラウザで http://127.0.0.1:8080/ を開きます。

```bash
docker compose down
```

ログインで発行したトークンや、記事の削除・プロフィールの変更は、コンテナ内の一時ファイルに保存されます。`docker compose down` でコンテナを消すと、初期状態に戻ります。

## 学習用のアカウント

| 利用者名 | パスワード | 権限 |
|---|---|---|
| `alice` | `alice-pass` | 一般 |
| `bob` | `bob-pass` | 一般 |
| `admin` | `admin-pass` | 管理者 |

## 収録したリクエスト

診断対象として残すか、まとめるか、外すかの判断は [ANSWERS.md](./ANSWERS.md) にまとめました。先に自分で巡回して、対象一覧を作ってから読んでください。

| 区分 | リクエスト |
|---|---|
| トップページ | `GET /`、`GET /?lang=en` |
| ログイン画面とログイン処理 | `GET /login.php`、`POST /login.php`（`next` でログイン後の戻り先を指定） |
| ログアウト処理 | `POST /logout.php`（GETは405を返す） |
| 認証用の特殊なリクエストヘッダ | `/api/orders`、`/api/orders/{id}`、`/api/profile`（`X-Lab-Token` ヘッダが必要） |
| パスの中のパラメータ | `/items/{id}`、`/items/{id}/reviews`、`/users/{name}/profile`、`/download/{file}` |
| 同じファイル名・同じパラメータ名で、値によって画面が違う | `/article.php?view=list`、`view=detail`、`view=edit`、`view=delete` |
| クエリの順序違い | `/search.php?q=juice&sort=price` と `/search.php?sort=price&q=juice` |
| 値で必要な権限が変わる | `/docs.php?type=public`、`type=internal`、`type=admin` |
| 表示に効かない飾りのパラメータ | `/news.php?page=1&utm_source=mail&utm_campaign=autumn`、`/api/notice?_=時刻` |
| 画面からは送られない隠れたパラメータ | `/search.php?debug=1`、`POST /api/profile` の `role` |
| 値がURLやファイル名のパラメータ | `/login.php?next=…`、`/terms.php?file=terms.txt` |
| ページ内の位置だけが違うURL | `/help.php#login`、`/help.php#logout` |

`X-Lab-Token` はログインのたびに発行され、マイページのJavaScriptがヘッダに付けてAPIを呼びます。ログアウトするとサーバ側で無効になります。

## テスト

アプリを起動した状態で、各事例の応答を curl で確かめます。

```bash
./tests/smoke.sh
```

## 構成

| パス | 内容 |
|---|---|
| `router.php` | 組み込みサーバのルータ。パスの中にパラメータを含むURLを振り分ける |
| `public/` | 画面（`.php`）と静的ファイル（`assets/`） |
| `src/bootstrap.php` | セッション、ログイン、CSRFトークン、`X-Lab-Token`、画面の部品 |
| `src/data.php` | 固定の教材データ |
| `src/routes/` | パスの中にパラメータを含むURLとAPIの処理 |
| `tests/smoke.sh` | スモークテスト |
