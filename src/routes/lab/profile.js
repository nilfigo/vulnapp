'use strict';

const express = require('express');
const router = express.Router();
const { getDb } = require('../../db');
const { layout, escapeHtml } = require('../../util/html');

function notLoggedInPage(res) {
  res.status(401).send(
    layout({
      title: 'ログインが必要です',
      content: `<section class="card">
        <h1>ログインが必要です</h1>
        <p>このページを見るには <a href="/login.html">ログイン</a> してください。</p>
      </section>`,
    })
  );
}

function profileHtml({ profile, viewer, safe }) {
  const name = safe ? escapeHtml(profile.display_name) : profile.display_name;
  const bio = safe ? escapeHtml(profile.bio) : profile.bio;
  const username = safe ? escapeHtml(profile.username) : profile.username;
  return `<section class="card">
    <h1>プロフィール #${profile.id}</h1>
    <p class="muted">閲覧者: ${escapeHtml(viewer.username)} (${escapeHtml(viewer.role)})</p>
    <dl class="profile">
      <dt>ユーザー名</dt><dd>${username}</dd>
      <dt>表示名</dt><dd>${name}</dd>
      <dt>ロール</dt><dd>${escapeHtml(profile.role)}</dd>
      <dt>自己紹介</dt><dd class="bio">${bio}</dd>
    </dl>
    <p class="muted">現在のURL中のID: ${escapeHtml(String(profile.id))}</p>
  </section>`;
}

// 脆弱版: ログインさえしていれば、URL中のIDが自分のものかどうかを検証せずに
// 他ユーザーのプロフィールを返してしまう（IDOR）。
router.get('/lab/vulnerable/profile/:id', (req, res) => {
  if (!req.user) return notLoggedInPage(res);
  const profile = getDb().prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!profile) {
    return res.status(404).send(layout({ title: 'プロフィールが見つかりません', content: '<p>該当ユーザーがいません。</p>' }));
  }
  res.send(
    layout({
      title: `プロフィール #${profile.id}（脆弱版）`,
      bodyClass: 'lab-page',
      content: profileHtml({ profile, viewer: req.user, safe: false }),
    })
  );
});

// 修正版: セッションのユーザーIDとURLのIDが一致するか、管理者かどうかを必ず検証する。
router.get('/lab/safe/profile/:id', (req, res) => {
  if (!req.user) return notLoggedInPage(res);
  const targetId = Number(req.params.id);
  if (req.user.id !== targetId && req.user.role !== 'admin') {
    return res.status(403).send(
      layout({
        title: 'アクセス拒否',
        content: `<section class="card"><h1>403 Forbidden</h1><p>他のユーザーのプロフィールは閲覧できません。</p></section>`,
      })
    );
  }
  const profile = getDb().prepare('SELECT * FROM users WHERE id = ?').get(targetId);
  if (!profile) {
    return res.status(404).send(layout({ title: 'プロフィールが見つかりません', content: '<p>該当ユーザーがいません。</p>' }));
  }
  res.send(
    layout({
      title: `プロフィール #${profile.id}（修正版）`,
      bodyClass: 'lab-page',
      content: profileHtml({ profile, viewer: req.user, safe: true }),
    })
  );
});

module.exports = router;
