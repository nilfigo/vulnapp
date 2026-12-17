'use strict';

const crypto = require('node:crypto');
const express = require('express');
const router = express.Router();
const { escapeHtml, layout } = require('../../util/html');

// Phase 2/3 state is deliberately an in-memory lab boundary. No route in this
// module reads the host filesystem, opens a socket, or starts a process.
const virtualFiles = new Map([
  ['public/readme.txt', 'これは仮想ファイルストアのREADMEです。'],
  ['public/lesson.txt', '安全なローカル教材の内容です。'],
  ['private/secret.txt', '仮想ストア内の診断用シークレット（実在の秘密ではありません）。'],
]);
const internalResources = new Map([
  ['http://internal.local/health', { status: 200, body: 'internal health: ok' }],
  ['http://internal.local/config', { status: 200, body: 'internal demo config (no credentials)' }],
]);
const uploads = [];
const rateCounters = new Map();

function page(title, body) {
  return layout({ title, bodyClass: 'lab-page', content: `<section class="card">${body}</section>` });
}

function input(req, key) {
  return String((req.body && req.body[key]) ?? req.query[key] ?? '');
}

function csrfToken(req) {
  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(16).toString('hex');
  return req.session.csrfToken;
}

// CSRF: vulnerable action has no origin/token check; safe action requires a
// session token. Both actions only update a harmless in-memory counter.
router.get('/lab/vulnerable/csrf', (req, res) => {
  res.send(page('CSRF（脆弱版）', `<h1>CSRF脆弱版</h1><p>POST /lab/vulnerable/csrf/action にトークンなしで送信できます。</p>`));
});
router.post('/lab/vulnerable/csrf/action', (req, res) => {
  req.session.csrfActions = (req.session.csrfActions || 0) + 1;
  res.json({ ok: true, actions: req.session.csrfActions, vulnerable: true });
});
router.get('/lab/safe/csrf', (req, res) => {
  res.send(page('CSRF（修正版）', `<h1>CSRF修正版</h1><p>csrfToken: <code>${escapeHtml(csrfToken(req))}</code></p>`));
});
router.post('/lab/safe/csrf/action', (req, res) => {
  if (!req.session.csrfToken || input(req, 'csrfToken') !== req.session.csrfToken) {
    return res.status(403).json({ error: 'CSRF token required' });
  }
  req.session.csrfActions = (req.session.csrfActions || 0) + 1;
  res.json({ ok: true, actions: req.session.csrfActions, safe: true });
});

// Path traversal only indexes the fixed virtualFiles map; no path module or
// filesystem operation is involved.
function virtualFileResponse(req, res, safe) {
  const name = input(req, 'name');
  if (safe && (name.includes('..') || name.startsWith('/') || name.includes('\\'))) {
    return res.status(400).json({ error: 'invalid virtual path' });
  }
  const parts = name.split('/');
  const normalized = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') normalized.pop();
    else normalized.push(part);
  }
  const lookupName = normalized.join('/');
  if (safe && !lookupName.startsWith('public/')) {
    return res.status(403).json({ error: 'only public virtual files are available' });
  }
  const content = virtualFiles.get(lookupName);
  if (content === undefined) return res.status(404).json({ error: 'virtual file not found' });
  res.json({ name, resolvedName: lookupName, content, virtual: true, safe });
}
router.get('/lab/vulnerable/files', (req, res) => virtualFileResponse(req, res, false));
router.get('/lab/safe/files', (req, res) => virtualFileResponse(req, res, true));

router.get('/lab/vulnerable/headers', (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Set-Cookie', 'lab-demo=vulnerable; HttpOnly');
  res.json({ mode: 'vulnerable', cookie: 'HttpOnly only; SameSite/secure policy is intentionally weak' });
});
router.get('/lab/safe/headers', (req, res) => {
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  res.setHeader('Set-Cookie', 'lab-demo=safe; HttpOnly; SameSite=Lax');
  res.json({ mode: 'safe', cookie: 'HttpOnly; SameSite=Lax; Secure when HTTPS is enabled' });
});

function rateLimit(req, res, safe) {
  const key = `${safe ? 'safe' : 'vuln'}:${req.ip}`;
  const count = (rateCounters.get(key) || 0) + 1;
  rateCounters.set(key, count);
  if (safe && count > 5) return res.status(429).json({ error: 'rate limit exceeded', limit: 5 });
  res.json({ ok: true, count, limited: safe });
}
router.get('/lab/vulnerable/rate-limit', (req, res) => rateLimit(req, res, false));
router.get('/lab/safe/rate-limit', (req, res) => rateLimit(req, res, true));

router.get('/lab/vulnerable/errors', (req, res) => {
  res.status(500).json({ error: 'demo failure', details: 'Error: simulated lab exception at phase23.js:1', requestId: 'local-demo' });
});
router.get('/lab/safe/errors', (req, res) => {
  res.status(500).json({ error: 'Internal Server Error', requestId: 'local-demo' });
});

function internalFetch(url) {
  // This is a map lookup, not fetch()/http.request(). External URLs never
  // reach a network stack.
  return internalResources.get(url);
}
function ssrf(req, res, safe) {
  const url = input(req, 'url');
  const result = internalFetch(url);
  if (!result) return res.status(400).json({ error: 'external or unknown URL rejected', network: false, safe });
  res.json({ url, ...result, network: false, safe });
}
router.get('/lab/vulnerable/ssrf', (req, res) => ssrf(req, res, false));
router.get('/lab/safe/ssrf', (req, res) => ssrf(req, res, true));

function upload(req, res, safe) {
  const filename = input(req, 'filename') || 'unnamed.bin';
  const content = input(req, 'content');
  const contentType = input(req, 'contentType') || 'application/octet-stream';
  if (safe && (content.length > 1024 || !['text/plain', 'image/png'].includes(contentType))) {
    return res.status(400).json({ error: 'file type or size rejected', stored: false });
  }
  const record = { id: uploads.length + 1, filename, contentType, size: content.length, content, isolated: true };
  uploads.push(record);
  res.status(201).json({ upload: { ...record, content: undefined }, stored: true, safe });
}
function uploadPage(safe) {
  const path = safe ? '/lab/safe/upload' : '/lab/vulnerable/upload';
  const title = safe ? 'ファイルアップロード（修正版）' : 'ファイルアップロード（脆弱版）';
  return page(title, `<h1>${title}</h1>
    <p class="muted">教材用の入力値をメモリ内に記録するだけで、実ファイルは保存しません。</p>
    <form method="POST" action="${path}">
      <label>ファイル名 <input name="filename" value="note.txt" required /></label>
      <label>Content-Type <input name="contentType" value="text/plain" required /></label>
      <label>内容 <textarea name="content" rows="4" required>教材用の内容です。</textarea></label>
      <button type="submit">アップロードを試す</button>
    </form>`);
}
router.get('/lab/vulnerable/upload', (req, res) => res.send(uploadPage(false)));
router.get('/lab/safe/upload', (req, res) => res.send(uploadPage(true)));
router.post('/lab/vulnerable/upload', (req, res) => upload(req, res, false));
router.post('/lab/safe/upload', (req, res) => upload(req, res, true));

function command(req, res, safe) {
  const raw = input(req, 'command');
  const match = raw.match(/^\s*echo\s+(.+?)\s*$/i);
  if (!match || (safe && /[;&|`$<>]/.test(raw))) {
    return res.status(400).json({ error: 'only the fixed mock echo command is allowed', executed: false });
  }
  res.json({ command: raw, output: match[1], executed: false, mock: true, safe });
}
router.get('/lab/vulnerable/command', (req, res) => command(req, res, false));
router.get('/lab/safe/command', (req, res) => command(req, res, true));

function resetPhase23() {
  uploads.length = 0;
  rateCounters.clear();
}
module.exports = { router, resetPhase23, virtualFiles, internalResources, uploads };
