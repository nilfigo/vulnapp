'use strict';

const express = require('express');
const router = express.Router();
const { resetLearnerData, resetAll } = require('../db');
const { resetLabData } = require('../db/labDb');
const { resetPhase23 } = require('./lab/phase23');

// 学習者データ（メモ・レポート・進捗・コメント欄・SQLi演習データ）を初期状態に戻す。
// ログインセッションはそのまま維持される。
router.post('/api/reset', (req, res) => {
  resetLearnerData();
  resetLabData();
  resetPhase23();
  res.json({ ok: true, scope: 'learner-data' });
});

// ユーザーアカウントを含む全データを初期状態へ戻す（全セッションは無効化される）。
router.post('/api/reset/all', (req, res) => {
  resetAll();
  resetLabData();
  resetPhase23();
  req.session.destroy(() => {
    res.clearCookie('vulnapp.sid');
    res.json({ ok: true, scope: 'all' });
  });
});

module.exports = router;
