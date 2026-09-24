'use strict';

const express = require('express');
const router = express.Router();
const { getDb, nowIso } = require('../db');
const { requireLogin } = require('../middleware/auth');
const { EXERCISES } = require('../data/exercises');
const { upsertProgress } = require('./progress');

router.get('/api/notes/:slug', requireLogin, (req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM notes WHERE user_id = ? AND exercise_slug = ? ORDER BY id DESC')
    .all(req.user.id, req.params.slug);
  res.json({ notes: rows });
});

router.post('/api/notes', requireLogin, (req, res) => {
  const { exerciseSlug, body } = req.body || {};
  if (!exerciseSlug || !body || !body.trim()) {
    return res.status(400).json({ error: 'exerciseSlug と body が必要です。' });
  }
  if (!EXERCISES.some((e) => e.slug === exerciseSlug)) {
    return res.status(404).json({ error: '課題が見つかりません。' });
  }
  const ts = nowIso();
  const result = getDb()
    .prepare('INSERT INTO notes (user_id, exercise_slug, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.id, exerciseSlug, body, ts, ts);

  // メモを初めて残した段階で「調査中」に進める（すでに報告済み・完了なら維持する）。
  const current = getDb()
    .prepare('SELECT status FROM progress WHERE user_id = ? AND exercise_slug = ?')
    .get(req.user.id, exerciseSlug);
  if (!current || current.status === 'not_started') {
    upsertProgress(req.user.id, exerciseSlug, 'researching');
  }

  const note = getDb().prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ note });
});

router.delete('/api/notes/:id', requireLogin, (req, res) => {
  const note = getDb().prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  if (!note || note.user_id !== req.user.id) {
    return res.status(404).json({ error: 'メモが見つかりません。' });
  }
  getDb().prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
