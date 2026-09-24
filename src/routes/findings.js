'use strict';

const express = require('express');
const router = express.Router();
const { getDb, nowIso } = require('../db');
const { requireLogin } = require('../middleware/auth');
const { EXERCISES } = require('../data/exercises');
const { upsertProgress } = require('./progress');

const REQUIRED_FIELDS = ['title', 'endpoint', 'steps', 'impact', 'severity', 'remediation'];
const VALID_SEVERITIES = ['info', 'low', 'medium', 'high', 'critical'];

router.get('/api/findings/:slug', requireLogin, (req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM findings WHERE user_id = ? AND exercise_slug = ? ORDER BY id DESC')
    .all(req.user.id, req.params.slug);
  res.json({ findings: rows });
});

router.post('/api/findings', requireLogin, (req, res) => {
  const { exerciseSlug } = req.body || {};
  if (!exerciseSlug || !EXERCISES.some((e) => e.slug === exerciseSlug)) {
    return res.status(404).json({ error: '課題が見つかりません。' });
  }
  for (const field of REQUIRED_FIELDS) {
    if (!req.body[field] || !String(req.body[field]).trim()) {
      return res.status(400).json({ error: `${field} は必須です。` });
    }
  }
  if (!VALID_SEVERITIES.includes(req.body.severity)) {
    return res.status(400).json({ error: `severity は ${VALID_SEVERITIES.join(', ')} のいずれかです。` });
  }

  const ts = nowIso();
  const { title, endpoint, steps, impact, severity, remediation } = req.body;
  const result = getDb()
    .prepare(
      `INSERT INTO findings
        (user_id, exercise_slug, title, endpoint, steps, impact, severity, remediation, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?)`
    )
    .run(req.user.id, exerciseSlug, title, endpoint, steps, impact, severity, remediation, ts, ts);

  upsertProgress(req.user.id, exerciseSlug, 'reported');

  const finding = getDb().prepare('SELECT * FROM findings WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ finding });
});

router.patch('/api/findings/:id', requireLogin, (req, res) => {
  const finding = getDb().prepare('SELECT * FROM findings WHERE id = ?').get(req.params.id);
  if (!finding || finding.user_id !== req.user.id) {
    return res.status(404).json({ error: 'レポートが見つかりません。' });
  }
  const { status } = req.body || {};
  const validStatus = ['submitted', 'reviewed', 'completed'];
  if (!validStatus.includes(status)) {
    return res.status(400).json({ error: `status は ${validStatus.join(', ')} のいずれかです。` });
  }
  const ts = nowIso();
  getDb().prepare('UPDATE findings SET status = ?, updated_at = ? WHERE id = ?').run(status, ts, req.params.id);
  if (status === 'completed') {
    upsertProgress(req.user.id, finding.exercise_slug, 'completed');
  }
  res.json({ ok: true });
});

module.exports = router;
