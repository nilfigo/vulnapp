#!/usr/bin/env bash
# シェルからのスモークテスト。サーバーを一時起動し、主要なAPI/課題ルートに
# curlでアクセスして期待どおりのレスポンスが返るかを確認する。
# 学習用・ローカル限定のアプリを対象とし、127.0.0.1 以外へはアクセスしない。
set -uo pipefail

HOST="127.0.0.1"
PORT="${SMOKE_PORT:-3801}"
BASE="http://${HOST}:${PORT}"
COOKIE_JAR="$(dirname "$0")/.smoke-cookie"
SMOKE_LOG="$(dirname "$0")/.smoke.log"
FAIL=0

cleanup() {
  rm -f "${COOKIE_JAR}" "${SMOKE_LOG}"
  if [[ -n "${SERVER_PID:-}" ]] && kill -0 "${SERVER_PID}" 2>/dev/null; then
    kill "${SERVER_PID}" 2>/dev/null
    wait "${SERVER_PID}" 2>/dev/null
  fi
}
trap cleanup EXIT

check() {
  local description="$1"
  local expected="$2"
  local actual="$3"
  if [[ "${actual}" == "${expected}" ]]; then
    echo "OK   - ${description} (got ${actual})"
  else
    echo "FAIL - ${description} (expected ${expected}, got ${actual})"
    FAIL=1
  fi
}

check_contains() {
  local description="$1"
  local haystack="$2"
  local needle="$3"
  if grep -qF -- "${needle}" <<< "${haystack}"; then
    echo "OK   - ${description}"
  else
    echo "FAIL - ${description} (expected to find: ${needle})"
    FAIL=1
  fi
}

echo "== Starting server on ${BASE} =="
NODE_ENV=production PORT="${PORT}" HOST="${HOST}" node "$(dirname "$0")/server.js" >"${SMOKE_LOG}" 2>&1 &
SERVER_PID=$!

for i in $(seq 1 30); do
  if curl -s -o /dev/null "${BASE}/health"; then
    break
  fi
  sleep 0.3
done

echo "== Health check =="
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${BASE}/health")
check "GET /health" "200" "${STATUS}"

echo "== Reset =="
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "${BASE}/api/reset")
check "POST /api/reset" "200" "${STATUS}"

echo "== Login =="
LOGIN_BODY=$(curl -s -c "${COOKIE_JAR}" -b "${COOKIE_JAR}" -X POST "${BASE}/api/login" \
  -H 'Content-Type: application/json' -d '{"username":"alice","password":"alice-pass"}')
check_contains "login succeeds for alice" "${LOGIN_BODY}" '"username":"alice"'

echo "== Exercises =="
EXERCISES_BODY=$(curl -s -b "${COOKIE_JAR}" "${BASE}/api/exercises")
check_contains "exercises list includes idor-profile" "${EXERCISES_BODY}" 'idor-profile'
check_contains "exercises list includes sqli-products" "${EXERCISES_BODY}" 'sqli-products'

echo "== Notes / Findings =="
NOTE_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -b "${COOKIE_JAR}" -X POST "${BASE}/api/notes" \
  -H 'Content-Type: application/json' -d '{"exerciseSlug":"idor-profile","body":"smoke test note"}')
check "POST /api/notes" "201" "${NOTE_STATUS}"

FINDING_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -b "${COOKIE_JAR}" -X POST "${BASE}/api/findings" \
  -H 'Content-Type: application/json' \
  -d '{"exerciseSlug":"idor-profile","title":"t","endpoint":"/lab/vulnerable/profile/:id","steps":"s","impact":"i","severity":"high","remediation":"r"}')
check "POST /api/findings" "201" "${FINDING_STATUS}"

echo "== IDOR (vulnerable vs safe) =="
IDOR_VULN=$(curl -s -b "${COOKIE_JAR}" "${BASE}/lab/vulnerable/profile/2")
check_contains "vulnerable profile leaks bob's bio" "${IDOR_VULN}" "他人に見られたくないメモ"
IDOR_SAFE_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -b "${COOKIE_JAR}" "${BASE}/lab/safe/profile/2")
check "safe profile blocks cross-user access" "403" "${IDOR_SAFE_STATUS}"

echo "== Reflected XSS (vulnerable vs safe) =="
PAYLOAD='<script>alert(1)</script>'
XSS_VULN=$(curl -s "${BASE}/lab/vulnerable/search?q=$(python3 -c 'import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))' "${PAYLOAD}" 2>/dev/null || printf '%s' "${PAYLOAD}")")
check_contains "vulnerable search reflects raw payload" "${XSS_VULN}" "${PAYLOAD}"
XSS_SAFE=$(curl -s "${BASE}/lab/safe/search?q=%3Cscript%3E")
check_contains "safe search escapes payload" "${XSS_SAFE}" "&lt;script&gt;"

echo "== Stored XSS (vulnerable vs safe) =="
curl -s -o /dev/null -X POST "${BASE}/lab/vulnerable/comments" \
  -H 'Content-Type: application/x-www-form-urlencoded' --data-urlencode 'body=<b>bold</b>'
STORED_VULN=$(curl -s "${BASE}/lab/vulnerable/comments")
check_contains "vulnerable comments store raw HTML" "${STORED_VULN}" "<b>bold</b>"
STORED_SAFE=$(curl -s "${BASE}/lab/safe/comments")
check_contains "safe comments escape the same stored data" "${STORED_SAFE}" "&lt;b&gt;bold&lt;/b&gt;"

echo "== SQL Injection (isolated demo route) =="
SQLI_VULN=$(curl -s --data-urlencode "q=' OR '1'='1" -G "${BASE}/lab/vulnerable/products")
ROW_COUNT=$(grep -o '<tr>' <<< "${SQLI_VULN}" | wc -l | tr -d ' ')
if [[ "${ROW_COUNT}" -ge 6 ]]; then
  echo "OK   - vulnerable products route leaks all rows via SQLi (rows: ${ROW_COUNT})"
else
  echo "FAIL - vulnerable products route did not leak rows (rows: ${ROW_COUNT})"
  FAIL=1
fi
SQLI_SAFE=$(curl -s --data-urlencode "q=' OR '1'='1" -G "${BASE}/lab/safe/products")
check_contains "safe products route rejects the injection payload" "${SQLI_SAFE}" "一致する商品は見つかりませんでした"

echo "== Reset again =="
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "${BASE}/api/reset")
check "POST /api/reset (again)" "200" "${STATUS}"

echo "=================================="
if [[ "${FAIL}" -eq 0 ]]; then
  echo "ALL CHECKS PASSED"
else
  echo "SOME CHECKS FAILED"
fi
exit "${FAIL}"
