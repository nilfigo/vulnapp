'use strict';

const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

function publicUser(row) {
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    displayName: row.display_name,
    bio: row.bio,
  };
}

// 教材用の固定アカウント一覧（パスワードは平文比較。実運用では絶対に行わないこと）。
router.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username と password が必要です。' });
  }
  const row = getDb().prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!row || row.password !== password) {
    return res.status(401).json({ error: 'ユーザー名またはパスワードが違います。' });
  }
  req.session.userId = row.id;
  res.json({ user: publicUser(row) });
});

router.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('vulnapp.sid');
    res.json({ ok: true });
  });
});

router.get('/api/session', (req, res) => {
  res.json({ user: req.user });
});

// 演習用に利用可能なアカウント一覧を公開する（パスワードは教材内でのみ意味があるため併記）。
router.get('/api/demo-accounts', (req, res) => {
  const rows = getDb().prepare('SELECT username, role, password FROM users').all();
  res.json({ accounts: rows });
});

module.exports = router;
