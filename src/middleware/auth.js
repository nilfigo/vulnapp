'use strict';

const { getDb } = require('../db');

function loadUser(req, res, next) {
  req.user = null;
  const userId = req.session && req.session.userId;
  if (userId) {
    const row = getDb().prepare('SELECT id, username, role, display_name, bio FROM users WHERE id = ?').get(userId);
    if (row) {
      req.user = {
        id: row.id,
        username: row.username,
        role: row.role,
        displayName: row.display_name,
        bio: row.bio,
      };
    }
  }
  next();
}

function requireLogin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: '未ログインです。/api/login でログインしてください。' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: '管理者権限が必要です。' });
  }
  next();
}

module.exports = { loadUser, requireLogin, requireAdmin };
