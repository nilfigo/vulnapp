'use strict';

const express = require('express');
const router = express.Router();
const { getDb, nowIso } = require('../db');
const { requireLogin } = require('../middleware/auth');
const { EXERCISES } = require('../data/exercises');

const VALID_STATUSES = ['not_started', 'researching', 'reported', 'completed'];

function upsertProgress(userId, slug, status) {
  const ts = nowIso();
  getDb()
    .prepare(
      `INSERT INTO progress (user_id, exercise_slug, status, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, exercise_slug) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at`
    )
    .run(userId, slug, status, ts);
}

router.get('/api/progress', requireLogin, (req, res) => {
  const rows = getDb().prepare('SELECT exercise_slug, status, updated_at FROM progress WHERE user_id = ?').all(req.user.id);
  res.json({ progress: rows });
});

router.patch('/api/progress/:slug', requireLogin, (req, res) => {
  const slug = req.params.slug;
  if (!EXERCISES.some((e) => e.slug === slug)) {
    return res.status(404).json({ error: '課題が見つかりません。' });
  }
  const { status } = req.body || {};
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status は ${VALID_STATUSES.join(', ')} のいずれかです。` });
  }
  upsertProgress(req.user.id, slug, status);
  res.json({ ok: true, slug, status });
});

module.exports = router;
module.exports.upsertProgress = upsertProgress;
