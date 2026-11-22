#!/bin/bash
# crawl-lab のスモークテスト。起動中のアプリ（既定は http://127.0.0.1:8082）に対して、
# 各事例のリクエストが想定どおりに応答するかを curl で確かめる。
# 使い方：./tests/smoke.sh [ベースURL]

set -u
BASE="${1:-http://127.0.0.1:8082}"
JAR="$(mktemp)"
trap 'rm -f "$JAR"' EXIT
CURL=(curl -s --noproxy 127.0.0.1 -b "$JAR" -c "$JAR")
pass=0
fail=0

check() { # check 説明 期待値 実際の値
  if [ "$2" = "$3" ]; then
    pass=$((pass + 1)); echo "ok   $1"
  else
    fail=$((fail + 1)); echo "NG   $1（期待：$2、実際：$3）"
  fi
}
status() { "${CURL[@]}" -o /dev/null -w '%{http_code}' "$@"; }
body() { "${CURL[@]}" "$@"; }
csrf() { body "$BASE$1" | sed -n 's/.*name="csrf" value="\([0-9a-f]*\)".*/\1/p' | head -1; }

# 1. トップページ
check "トップページ" 200 "$(status "$BASE/")"
check "表示言語の切り替え（?lang=en）" 1 "$(body "$BASE/?lang=en" | grep -c 'Crawl Lab</a>')"

# 3. パスの中のパラメータ
check "/items/1" 200 "$(status "$BASE/items/1")"
check "/items/1/reviews" 200 "$(status "$BASE/items/1/reviews")"
check "/items/99 は404" 404 "$(status "$BASE/items/99")"
check "/users/alice/profile" 200 "$(status "$BASE/users/alice/profile")"
check "/download/manual.txt" 200 "$(status "$BASE/download/manual.txt")"
check "/download/../src/data.php は404" 404 "$(status --path-as-is "$BASE/download/..%2Fsrc%2Fdata.php")"

# 3. 同じファイル名・同じパラメータ名で、値によって画面が違う
check "article.php?view=list" 200 "$(status "$BASE/article.php?view=list")"
check "article.php?view=detail&id=1" 200 "$(status "$BASE/article.php?view=detail&id=1")"
check "未ログインの view=edit はログイン画面へ" 302 "$(status "$BASE/article.php?view=edit&id=1")"

# 3. クエリの順序違い
a="$(body "$BASE/search.php?q=juice&sort=price" | grep -o '<li><a href="/items/[0-9]*">' | tr -d '\n')"
b="$(body "$BASE/search.php?sort=price&q=juice" | grep -o '<li><a href="/items/[0-9]*">' | tr -d '\n')"
check "クエリの順序が違っても同じ結果" "$a" "$b"

# 追加：画面から送られない隠れたパラメータ
check "search.php?debug=1 で条件が出る" 1 "$(body "$BASE/search.php?q=juice&debug=1" | grep -c 'class="debug"')"

# 追加：表示に効かない飾りのパラメータ
x="$(body "$BASE/news.php?page=1" | grep -o '<li>[^<]*</li>' | tr -d '\n')"
y="$(body "$BASE/news.php?page=1&utm_source=mail&utm_campaign=autumn" | grep -o '<li>[^<]*</li>' | tr -d '\n')"
check "utm_* を付けても同じ内容" "$x" "$y"
check "/api/notice?_=時刻" 200 "$(status "$BASE/api/notice?_=1")"

# 追加：値がURLやファイル名のパラメータ
check "terms.php?file=terms.txt" 200 "$(status "$BASE/terms.php?file=terms.txt")"
check "terms.php?file=../src/data.php は404" 404 "$(status "$BASE/terms.php?file=../src/data.php")"

# 追加：値で必要な権限が変わる（未ログイン）
check "docs.php?type=public" 200 "$(status "$BASE/docs.php?type=public")"
check "未ログインの type=internal はログイン画面へ" 302 "$(status "$BASE/docs.php?type=internal")"

# 5. 認証用ヘッダなしのAPIは401
check "ヘッダなしの /api/orders は401" 401 "$(status "$BASE/api/orders")"

# 2. ログイン（next は同じサイトのパスだけ）
token="$(csrf /login.php)"
loc="$("${CURL[@]}" -o /dev/null -w '%{redirect_url}' -d "csrf=$token&username=alice&password=alice-pass&next=//example.com/" "$BASE/login.php")"
check "外部への next は受け付けない" "$BASE/mypage.php" "$loc"
api="$(body "$BASE/mypage.php" | sed -n 's/.*data-token="\([0-9a-f]*\)".*/\1/p')"
check "ログイン後にAPIトークンが発行される" 40 "${#api}"

# ログイン後
check "ログイン後の type=internal" 200 "$(status "$BASE/docs.php?type=internal")"
check "一般利用者の type=admin は403" 403 "$(status "$BASE/docs.php?type=admin")"
check "ヘッダ付きの /api/orders" 200 "$(status -H "X-Lab-Token: $api" "$BASE/api/orders")"
check "自分の注文 /api/orders/101" 200 "$(status -H "X-Lab-Token: $api" "$BASE/api/orders/101")"
check "他人の注文 /api/orders/201 は404" 404 "$(status -H "X-Lab-Token: $api" "$BASE/api/orders/201")"
check "ログイン後の view=edit" 200 "$(status "$BASE/article.php?view=edit&id=1")"

# 4. ログアウト：GETは受け付けず、POSTでトークンも無効になる
check "GETのログアウトは405" 405 "$(status "$BASE/logout.php")"
token="$(csrf /mypage.php)"
check "POSTのログアウト" 302 "$(status -d "csrf=$token" "$BASE/logout.php")"
check "ログアウト後はトークンが使えない" 401 "$(status -H "X-Lab-Token: $api" "$BASE/api/orders")"
check "ログアウト後のマイページはログイン画面へ" 302 "$(status "$BASE/mypage.php")"

echo "----"
echo "成功：$pass　失敗：$fail"
[ "$fail" -eq 0 ]
