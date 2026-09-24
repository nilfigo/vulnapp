'use strict';

const express = require('express');
const router = express.Router();
const { layout, escapeHtml } = require('../../util/html');

// 検索対象は演習用の静的なFAQ一覧（DBは使わない。反射型XSSの学習に専念するため）。
const FAQ_ARTICLES = [
  { title: 'アカウントの初期パスワードを教えてください', body: '学習ポータルのログイン画面をご確認ください。' },
  { title: '進捗はどこで確認できますか', body: '学習ポータルのトップページで課題ごとの進捗を確認できます。' },
  { title: 'データをリセットしたい', body: '学習ポータルの「データを初期化」ボタンから初期化できます。' },
];

function searchArticles(q) {
  if (!q) return [];
  const needle = q.toLowerCase();
  return FAQ_ARTICLES.filter(
    (a) => a.title.toLowerCase().includes(needle) || a.body.toLowerCase().includes(needle)
  );
}

function resultsHtml(items, safe) {
  if (items.length === 0) {
    return '<p class="muted">一致するFAQは見つかりませんでした。</p>';
  }
  return `<ul class="search-results">${items
    .map((a) => `<li><strong>${safe ? escapeHtml(a.title) : a.title}</strong><p>${safe ? escapeHtml(a.body) : a.body}</p></li>`)
    .join('')}</ul>`;
}

function searchPage({ q, safe }) {
  const heading = safe ? escapeHtml(q) : q;
  const results = searchArticles(q);
  return `<section class="card">
    <h1>FAQ検索${safe ? '（修正版）' : '（脆弱版）'}</h1>
    <form method="GET">
      <input type="text" name="q" value="${escapeHtml(q || '')}" placeholder="キーワードを入力" />
      <button type="submit">検索</button>
    </form>
    ${q ? `<p>検索キーワード: ${heading}</p>` : ''}
    ${q ? results.length + '件ヒットしました。' : ''}
    ${searchResultsBlock(results, safe)}
  </section>`;
}

function searchResultsBlock(results, safe) {
  return resultsHtml(results, safe);
}

// 脆弱版: 検索キーワードをHTMLエスケープせずにそのままページへ埋め込む（反射型XSS）。
router.get('/lab/vulnerable/search', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  res.send(layout({ title: 'FAQ検索（脆弱版）', bodyClass: 'lab-page', content: searchPage({ q, safe: false }) }));
});

// 修正版: 検索キーワードを表示前に必ずHTMLエスケープする。
router.get('/lab/safe/search', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  res.send(layout({ title: 'FAQ検索（修正版）', bodyClass: 'lab-page', content: searchPage({ q, safe: true }) }));
});

module.exports = router;
