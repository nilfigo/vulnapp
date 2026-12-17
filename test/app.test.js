'use strict';

process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'test-secret';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { createApp } = require('../src/app');
const { init: initMainDb, resetLearnerData, resetAll } = require('../src/db');
const { init: initLabDb, resetLabData } = require('../src/db/labDb');

initMainDb();
initLabDb();

const app = createApp();
const server = http.createServer(app);

let baseUrl;

test.before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

// 単純なCookie保持機能付きのHTTPクライアント。
function makeClient() {
  let cookie = '';
  async function request(method, path, body) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      redirect: 'manual',
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      cookie = setCookie.split(';')[0];
    }
    return res;
  }
  return { request };
}

async function jsonBody(res) {
  return res.json();
}

test('GET /health returns ok status', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const data = await jsonBody(res);
  assert.equal(data.status, 'ok');
  assert.equal(data.localOnly, true);
});

test('POST /api/reset resets learner data without requiring auth', async () => {
  const res = await fetch(`${baseUrl}/api/reset`, { method: 'POST' });
  assert.equal(res.status, 200);
  const data = await jsonBody(res);
  assert.equal(data.ok, true);
});

test('login rejects invalid credentials and accepts valid ones', async () => {
  const client = makeClient();
  const bad = await client.request('POST', '/api/login', { username: 'alice', password: 'wrong' });
  assert.equal(bad.status, 401);

  const good = await client.request('POST', '/api/login', { username: 'alice', password: 'alice-pass' });
  assert.equal(good.status, 200);
  const data = await jsonBody(good);
  assert.equal(data.user.username, 'alice');

  const session = await client.request('GET', '/api/session');
  const sessionData = await jsonBody(session);
  assert.equal(sessionData.user.username, 'alice');
});

test('exercises list requires login and returns seeded Phase 1-3 exercises', async () => {
  const anon = await fetch(`${baseUrl}/api/exercises`);
  assert.equal(anon.status, 401);

  const client = makeClient();
  await client.request('POST', '/api/login', { username: 'alice', password: 'alice-pass' });
  const res = await client.request('GET', '/api/exercises');
  assert.equal(res.status, 200);
  const data = await jsonBody(res);
  assert.equal(data.exercises.length, 12);
  assert.ok(data.exercises.every((e) => e.progress === 'not_started'));
  assert.ok(data.exercises.every((e) => e.launchUrl.startsWith('/lab/vulnerable/')));
  assert.equal(data.exercises.find((e) => e.slug === 'idor-profile').launchUrl, '/lab/vulnerable/profile/1');
});

test('course launch URLs open vulnerable routes before the safe comparison routes', async () => {
  const client = makeClient();
  await client.request('POST', '/api/login', { username: 'alice', password: 'alice-pass' });
  const exercises = await jsonBody(await client.request('GET', '/api/exercises'));

  for (const exercise of exercises.exercises) {
    const response = await client.request('GET', exercise.launchUrl);
    assert.notEqual(response.status, 404, `${exercise.slug} launch URL should resolve`);
  }
});

test('Phase 2 routes demonstrate CSRF, virtual traversal, headers, rate limits, and safe errors', async () => {
  const client = makeClient();
  const csrfPage = await client.request('GET', '/lab/safe/csrf');
  assert.equal(csrfPage.status, 200);
  const csrfHtml = await csrfPage.text();
  const token = csrfHtml.match(/csrfToken: <code>([^<]+)/)[1];
  assert.equal((await client.request('POST', '/lab/safe/csrf/action', {})).status, 403);
  assert.equal((await client.request('POST', '/lab/safe/csrf/action', { csrfToken: token })).status, 200);
  const vulnFile = await client.request('GET', '/lab/vulnerable/files?name=private%2Fsecret.txt');
  assert.equal(vulnFile.status, 200);
  assert.equal((await client.request('GET', '/lab/safe/files?name=..%2Fprivate%2Fsecret.txt')).status, 400);
  assert.ok((await client.request('GET', '/lab/safe/headers')).headers.get('content-security-policy'));
  for (let i = 0; i < 5; i += 1) await client.request('GET', '/lab/safe/rate-limit');
  assert.equal((await client.request('GET', '/lab/safe/rate-limit')).status, 429);
  const safeError = await client.request('GET', '/lab/safe/errors');
  assert.equal(safeError.status, 500);
  assert.doesNotMatch(await safeError.text(), /phase23\.js/);
});

test('Phase 3 simulators never perform external effects and enforce safe boundaries', async () => {
  const external = await fetch(`${baseUrl}/lab/safe/ssrf?url=${encodeURIComponent('http://example.com')}`);
  assert.equal(external.status, 400);
  const internal = await fetch(`${baseUrl}/lab/vulnerable/ssrf?url=${encodeURIComponent('http://internal.local/health')}`);
  assert.equal((await internal.json()).network, false);
  const badUpload = await fetch(`${baseUrl}/lab/safe/upload`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: 'x.exe', contentType: 'application/x-msdownload', content: 'x' }),
  });
  assert.equal(badUpload.status, 400);
  const upload = await fetch(`${baseUrl}/lab/safe/upload`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: 'note.txt', contentType: 'text/plain', content: 'hello' }),
  });
  assert.equal(upload.status, 201);
  const command = await fetch(`${baseUrl}/lab/safe/command?command=${encodeURIComponent('echo hello')}`);
  assert.equal((await command.json()).executed, false);
  const injection = await fetch(`${baseUrl}/lab/safe/command?command=${encodeURIComponent('echo hello;whoami')}`);
  assert.equal(injection.status, 400);
});

test('exercise detail exposes staged hints and hides model answer until reported', async () => {
  const client = makeClient();
  await client.request('POST', '/api/login', { username: 'alice', password: 'alice-pass' });

  const res = await client.request('GET', '/api/exercises/idor-profile?step=1');
  const data = await jsonBody(res);
  assert.equal(data.hints.length, 1);
  assert.equal(data.modelAnswer, null);
});

test('notes: create then list persists diagnostic memo and advances progress', async () => {
  const client = makeClient();
  await client.request('POST', '/api/login', { username: 'alice', password: 'alice-pass' });

  const create = await client.request('POST', '/api/notes', {
    exerciseSlug: 'idor-profile',
    body: 'IDを変えてアクセスすると閲覧できた',
  });
  assert.equal(create.status, 201);

  const list = await client.request('GET', '/api/notes/idor-profile');
  const listData = await jsonBody(list);
  assert.equal(listData.notes.length, 1);

  const progress = await client.request('GET', '/api/progress');
  const progressData = await jsonBody(progress);
  const idor = progressData.progress.find((p) => p.exercise_slug === 'idor-profile');
  assert.equal(idor.status, 'researching');
});

test('findings: submit report advances progress and reveals model answer', async () => {
  const client = makeClient();
  await client.request('POST', '/api/login', { username: 'alice', password: 'alice-pass' });

  const submit = await client.request('POST', '/api/findings', {
    exerciseSlug: 'idor-profile',
    title: 'IDOR: プロフィール閲覧',
    endpoint: '/lab/vulnerable/profile/:id',
    steps: 'ログイン後、URLのIDを別ユーザーのIDに変更してアクセスする。',
    impact: '他ユーザーの個人情報が閲覧できる。',
    severity: 'high',
    remediation: '所有者チェックをサーバー側で必ず行う。',
  });
  assert.equal(submit.status, 201);
  const submitData = await jsonBody(submit);
  assert.equal(submitData.finding.status, 'submitted');

  const detail = await client.request('GET', '/api/exercises/idor-profile');
  const detailData = await jsonBody(detail);
  assert.ok(detailData.modelAnswer);
  assert.equal(detailData.progress, 'reported');

  const complete = await client.request('PATCH', `/api/findings/${submitData.finding.id}`, { status: 'completed' });
  assert.equal(complete.status, 200);

  const progressAfter = await client.request('GET', '/api/progress');
  const progressData = await jsonBody(progressAfter);
  const idor = progressData.progress.find((p) => p.exercise_slug === 'idor-profile');
  assert.equal(idor.status, 'completed');
});

test('IDOR: vulnerable route leaks another user profile, safe route blocks it', async () => {
  const client = makeClient();
  await client.request('POST', '/api/login', { username: 'alice', password: 'alice-pass' });

  const vulnerable = await client.request('GET', '/lab/vulnerable/profile/2');
  assert.equal(vulnerable.status, 200);
  const html = await vulnerable.text();
  assert.match(html, /bob/);

  const safeBlocked = await client.request('GET', '/lab/safe/profile/2');
  assert.equal(safeBlocked.status, 403);

  const safeOwn = await client.request('GET', '/lab/safe/profile/1');
  assert.equal(safeOwn.status, 200);
});

test('reflected XSS: vulnerable route echoes raw payload, safe route escapes it', async () => {
  const payload = '<script>alert(1)</script>';
  const vulnerable = await fetch(`${baseUrl}/lab/vulnerable/search?q=${encodeURIComponent(payload)}`);
  const vulnHtml = await vulnerable.text();
  assert.ok(vulnHtml.includes(payload));

  const safe = await fetch(`${baseUrl}/lab/safe/search?q=${encodeURIComponent(payload)}`);
  const safeHtml = await safe.text();
  assert.ok(!safeHtml.includes(payload));
  assert.ok(safeHtml.includes('&lt;script&gt;'));
});

test('stored XSS: vulnerable route persists raw HTML, safe rendering escapes the same data', async () => {
  await fetch(`${baseUrl}/api/reset`, { method: 'POST' });
  const payload = '<img src=x onerror=alert(2)>';
  const post = await fetch(`${baseUrl}/lab/vulnerable/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `body=${encodeURIComponent(payload)}`,
  });
  assert.equal(post.status, 200); // follow-redirect既定でコメント一覧が返る

  const vulnerableList = await fetch(`${baseUrl}/lab/vulnerable/comments`);
  const vulnHtml = await vulnerableList.text();
  assert.ok(vulnHtml.includes(payload));

  const safeList = await fetch(`${baseUrl}/lab/safe/comments`);
  const safeHtml = await safeList.text();
  assert.ok(!safeHtml.includes(payload));
  assert.ok(safeHtml.includes('&lt;img src=x onerror=alert(2)&gt;'));
});

test('SQL injection: vulnerable products route leaks all rows, safe route uses bound params', async () => {
  const payload = "' OR '1'='1";
  const vulnerable = await fetch(`${baseUrl}/lab/vulnerable/products?q=${encodeURIComponent(payload)}`);
  const vulnHtml = await vulnerable.text();
  const rowCount = (vulnHtml.match(/<tr>/g) || []).length - 1; // minus header row
  assert.ok(rowCount >= 6, `expected all seeded products to leak, got ${rowCount} rows`);

  const safe = await fetch(`${baseUrl}/lab/safe/products?q=${encodeURIComponent(payload)}`);
  const safeHtml = await safe.text();
  assert.ok(safeHtml.includes('一致する商品は見つかりませんでした'));
});

test('reset: POST /api/reset clears comments and resets progress but keeps accounts', async () => {
  const client = makeClient();
  await client.request('POST', '/api/login', { username: 'alice', password: 'alice-pass' });
  await client.request('POST', '/api/notes', { exerciseSlug: 'xss-reflected-search', body: 'メモ' });

  const resetRes = await fetch(`${baseUrl}/api/reset`, { method: 'POST' });
  assert.equal(resetRes.status, 200);

  const progress = await client.request('GET', '/api/progress');
  const progressData = await jsonBody(progress);
  assert.ok(progressData.progress.every((p) => p.status === 'not_started'));

  const login = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'alice', password: 'alice-pass' }),
  });
  assert.equal(login.status, 200);
});
