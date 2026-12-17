'use strict';

// 安全なルート (/lab/safe/*) で使うための最小限のHTMLエスケープ。
// 脆弱なルート (/lab/vulnerable/*) では意図的にこれを使わない。
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function layout({ title, bodyClass = '', content }) {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="/css/style.css" />
</head>
<body class="${escapeHtml(bodyClass)}">
<div class="warning-banner">⚠️ 学習用・ローカル限定の教材アプリです。実在サービスへの攻撃には使用しないでください。</div>
<header class="topnav">
  <a href="/">学習ポータル</a>
  <a href="/lab/vulnerable/search">教材アプリ（検索）</a>
  <a href="/lab/vulnerable/comments">教材アプリ（コメント）</a>
  <a href="/lab/vulnerable/products">教材アプリ（商品）</a>
  <span class="nav-user" id="nav-user"></span>
</header>
<main>
${content}
</main>
<script src="/js/common.js"></script>
</body>
</html>`;
}

module.exports = { escapeHtml, layout };
