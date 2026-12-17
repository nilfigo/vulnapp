'use strict';

const express = require('express');
const router = express.Router();
const { EXERCISES } = require('../data/exercises');
const { getDb } = require('../db');
const { requireLogin } = require('../middleware/auth');

function launchUrl(ex, user) {
  const vulnerableUrl = ex.targetUrls.find((url) => url.startsWith('/lab/vulnerable/'));
  if (!vulnerableUrl) return null;

  // 課題一覧からは、比較用ではなく脆弱版を最初に開く。
  // プロフィール課題のプレースホルダーはログイン利用者自身のIDへ解決する。
  const withDefaultInput = vulnerableUrl
    .replace('?name=...', '?name=public%2Freadme.txt')
    .replace('?url=...', '?url=http%3A%2F%2Finternal.local%2Fhealth');
  return withDefaultInput.replace(':id', String(user.id)).replace('...', '');
}

function summarize(ex, user) {
  return {
    slug: ex.slug,
    title: ex.title,
    category: ex.category,
    difficulty: ex.difficulty,
    background: ex.background,
    targetUrls: ex.targetUrls,
    launchUrl: user ? launchUrl(ex, user) : null,
  };
}

function getProgressFor(userId, slug) {
  const row = getDb()
    .prepare('SELECT status FROM progress WHERE user_id = ? AND exercise_slug = ?')
    .get(userId, slug);
  return row ? row.status : 'not_started';
}

router.get('/api/exercises', requireLogin, (req, res) => {
  const list = EXERCISES.map((ex) => ({
    ...summarize(ex, req.user),
    progress: getProgressFor(req.user.id, ex.slug),
  }));
  res.json({ exercises: list });
});

router.get('/api/exercises/:slug', requireLogin, (req, res) => {
  const ex = EXERCISES.find((e) => e.slug === req.params.slug);
  if (!ex) return res.status(404).json({ error: '課題が見つかりません。' });

  // ヒントは段階表示。?step=1 のように指定した数まで開示する。既定値は1。
  const step = Math.max(1, Math.min(ex.hints.length, parseInt(req.query.step, 10) || 1));
  const hints = ex.hints.slice(0, step);

  const progress = getProgressFor(req.user.id, ex.slug);
  const finding = getDb()
    .prepare('SELECT id FROM findings WHERE user_id = ? AND exercise_slug = ? ORDER BY id DESC LIMIT 1')
    .get(req.user.id, ex.slug);

  res.json({
    ...summarize(ex, req.user),
    hints,
    hintsTotal: ex.hints.length,
    hintStep: step,
    expectedFindings: ex.expectedFindings,
    progress,
    // 模範解答はレポートを一度は提出した後、または明示的な force フラグでのみ開示する。
    modelAnswer: finding || req.query.force === '1' ? ex.modelAnswer : null,
  });
});

module.exports = router;
