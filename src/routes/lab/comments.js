'use strict';

const express = require('express');
const router = express.Router();
const { getDb, nowIso } = require('../../db');
const { layout, escapeHtml } = require('../../util/html');

function fetchComments() {
  return getDb()
    .prepare(
      `SELECT c.id, c.body, c.created_at, u.username AS author
       FROM comments c LEFT JOIN users u ON u.id = c.user_id
       ORDER BY c.id DESC`
    )
    .all();
}

function commentsPage({ safe, message }) {
  const comments = fetchComments();
  const list = comments
    .map((c) => {
      const author = escapeHtml(c.author || '匿名');
      const body = safe ? escapeHtml(c.body) : c.body;
      return `<li class="comment"><span class="comment-author">${author}</span><div class="comment-body">${body}</div></li>`;
    })
    .join('');
  return `<section class="card">
    <h1>コメント欄${safe ? '（修正版）' : '（脆弱版）'}</h1>
    ${message ? `<p class="notice">${escapeHtml(message)}</p>` : ''}
    <form method="POST" action="${safe ? '/lab/safe/comments' : '/lab/vulnerable/comments'}">
      <textarea name="body" rows="3" placeholder="コメントを入力してください" required></textarea>
      <button type="submit">投稿する</button>
    </form>
    <ul class="comment-list">${list || '<li class="muted">まだコメントがありません。</li>'}</ul>
  </section>`;
}

// 脆弱版: 投稿・表示のどちらでもHTMLエスケープを行わない（格納型XSS）。
router.get('/lab/vulnerable/comments', (req, res) => {
  res.send(layout({ title: 'コメント欄（脆弱版）', bodyClass: 'lab-page', content: commentsPage({ safe: false }) }));
});

router.post('/lab/vulnerable/comments', (req, res) => {
  const body = (req.body && req.body.body) || '';
  if (!body.trim()) {
    return res.status(400).send(layout({ title: 'コメント欄（脆弱版）', content: commentsPage({ safe: false, message: 'コメントを入力してください。' }) }));
  }
  const userId = req.user ? req.user.id : null;
  getDb().prepare('INSERT INTO comments (user_id, body, created_at) VALUES (?, ?, ?)').run(userId, body, nowIso());
  res.redirect('/lab/vulnerable/comments');
});

// 修正版: 表示時に必ずHTMLエスケープしてから出力する。
router.get('/lab/safe/comments', (req, res) => {
  res.send(layout({ title: 'コメント欄（修正版）', bodyClass: 'lab-page', content: commentsPage({ safe: true }) }));
});

router.post('/lab/safe/comments', (req, res) => {
  const body = (req.body && req.body.body) || '';
  if (!body.trim()) {
    return res.status(400).send(layout({ title: 'コメント欄（修正版）', content: commentsPage({ safe: true, message: 'コメントを入力してください。' }) }));
  }
  const userId = req.user ? req.user.id : null;
  getDb().prepare('INSERT INTO comments (user_id, body, created_at) VALUES (?, ?, ?)').run(userId, body, nowIso());
  res.redirect('/lab/safe/comments');
});

module.exports = router;
