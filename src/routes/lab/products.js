'use strict';

const express = require('express');
const router = express.Router();
const { getLabDb } = require('../../db/labDb');
const { layout, escapeHtml } = require('../../util/html');

function resultsHtml(rows, safe, errorMessage) {
  if (errorMessage) {
    return `<p class="notice notice-error">検索エラー: ${escapeHtml(errorMessage)}</p>`;
  }
  if (rows.length === 0) {
    return '<p class="muted">一致する商品は見つかりませんでした。</p>';
  }
  return `<table class="product-table"><thead><tr><th>商品名</th><th>カテゴリ</th><th>価格</th><th>説明</th></tr></thead><tbody>${rows
    .map(
      (p) =>
        `<tr><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.category)}</td><td>¥${Number(p.price).toLocaleString('ja-JP')}</td><td>${escapeHtml(p.description)}</td></tr>`
    )
    .join('')}</tbody></table>`;
}

function productsPage({ q, safe, rows, errorMessage }) {
  return `<section class="card">
    <h1>商品検索${safe ? '（修正版）' : '（脆弱版）'}</h1>
    <p class="muted">このデモは学習ポータルのユーザー情報とは完全に分離された、演習専用のダミー商品データベースを利用しています。</p>
    <form method="GET">
      <input type="text" name="q" value="${escapeHtml(q || '')}" placeholder="商品名で検索" />
      <button type="submit">検索</button>
    </form>
    ${resultsHtml(rows, safe, errorMessage)}
  </section>`;
}

// 脆弱版: 検索キーワードを文字列連結でSQL文へ直接組み込む（SQLインジェクション）。
// このルートが操作するのは隔離されたデモ用DB (data/lab.db) のみで、
// 学習者アカウントや進捗・レポートを保存するメインDBには一切アクセスできない。
router.get('/lab/vulnerable/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  let rows = [];
  let errorMessage = null;
  try {
    if (q) {
      const sql = `SELECT * FROM lab_products WHERE name LIKE '%${q}%'`;
      rows = getLabDb().prepare(sql).all();
    } else {
      rows = getLabDb().prepare('SELECT * FROM lab_products').all();
    }
  } catch (err) {
    errorMessage = err.message;
  }
  res.send(layout({ title: '商品検索（脆弱版）', bodyClass: 'lab-page', content: productsPage({ q, safe: false, rows, errorMessage }) }));
});

// 修正版: プレースホルダ（パラメータバインディング）を使い、入力値とSQL構文を分離する。
router.get('/lab/safe/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  let rows;
  if (q) {
    rows = getLabDb().prepare('SELECT * FROM lab_products WHERE name LIKE ?').all(`%${q}%`);
  } else {
    rows = getLabDb().prepare('SELECT * FROM lab_products').all();
  }
  res.send(layout({ title: '商品検索（修正版）', bodyClass: 'lab-page', content: productsPage({ q, safe: true, rows, errorMessage: null }) }));
});

module.exports = router;
