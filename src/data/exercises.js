'use strict';

// 課題定義。脆弱ルートは /lab/vulnerable/*、修正済みルートは /lab/safe/* に分離している。
const EXERCISES = [
  {
    slug: 'idor-profile',
    title: '認証・認可: プロフィールのIDOR',
    category: 'access-control',
    difficulty: 'easy',
    background: '受講者アカウント(alice)としてログインし、自分のプロフィール画面を開くと' +
      'URLに数値のユーザーIDが含まれています。他人のプロフィールを閲覧できてしまわないか確認してください。',
    targetUrls: ['/lab/vulnerable/profile/:id', '/lab/safe/profile/:id (修正版・比較用)'],
    hints: [
      'まずは自分のプロフィールを開き、URL中のIDの値を確認しましょう。',
      'URLのIDを別の値（例: 自分のID+1やID-1）に変えてアクセスするとどうなりますか。',
      'サーバー側でログインユーザーとURLのIDが一致しているか検証されていない可能性があります。' +
        '/lab/safe/profile/:id と挙動を比較してみましょう。',
    ],
    expectedFindings: [
      '脆弱性種別: 認可不備 (IDOR / Broken Access Control)',
      '対象: GET /lab/vulnerable/profile/:id',
      '再現: ログイン後、他ユーザーのIDを指定してアクセスすると本来閲覧できないプロフィール情報が見える。',
      '影響: 他ユーザーの個人情報（表示名・自己紹介など）が閲覧される。',
    ],
    modelAnswer: {
      cwe: 'CWE-639 (Authorization Bypass Through User-Controlled Key)',
      owasp: 'A01:2021 - Broken Access Control',
      summary: 'サーバー側でセッションのユーザーIDとリクエストされたプロフィールIDの所有者確認を行っていないため、' +
        'URL中のIDを変更するだけで他ユーザーの情報を閲覧できる。',
      remediation: 'リクエストされたリソースの所有者がログインユーザー本人（または管理者）であることを' +
        'サーバー側で必ず検証する。IDを推測されないUUID化するだけでは根本対策にならない点に注意。',
    },
  },
  {
    slug: 'xss-reflected-search',
    title: '入力値検証: 検索画面の反射型XSS',
    category: 'xss',
    difficulty: 'easy',
    background: '商品検索画面はキーワードを検索結果ページにそのまま表示します。' +
      '検索キーワードの内容がどのようにHTMLへ反映されるか確認してください。',
    targetUrls: ['/lab/vulnerable/search?q=...', '/lab/safe/search?q=... (修正版・比較用)'],
    hints: [
      'まずは通常のキーワードで検索し、結果ページに「検索キーワード: ...」の表示があることを確認しましょう。',
      '検索キーワードに <b>test</b> のようなHTMLタグを含めるとどう表示されますか。',
      'HTMLタグがエスケープされずそのまま解釈される場合、スクリプトタグや属性を使って任意のJavaScriptを実行できる可能性があります。',
    ],
    expectedFindings: [
      '脆弱性種別: 反射型XSS (Reflected Cross-Site Scripting)',
      '対象: GET /lab/vulnerable/search?q=',
      '再現: qパラメータにHTML/JSを含めるとエスケープされずページに出力される。',
      '影響: 悪意あるリンクを開かせることでユーザーのブラウザ上で任意スクリプトが実行され得る。',
    ],
    modelAnswer: {
      cwe: 'CWE-79 (Improper Neutralization of Input During Web Page Generation)',
      owasp: 'A03:2021 - Injection',
      summary: 'ユーザー入力の検索キーワードをHTMLエスケープせずにレスポンスへ埋め込んでいるため、' +
        'HTML/JavaScriptを注入できる。',
      remediation: '出力時に文脈に応じたエスケープ（HTMLエンティティ化）を行う。テンプレートエンジンの' +
        '自動エスケープ機能を利用し、danger的なAPI（innerHTMLの直接構築等）を避ける。',
    },
  },
  {
    slug: 'xss-stored-comments',
    title: '入力値検証: コメント欄の格納型XSS',
    category: 'xss',
    difficulty: 'medium',
    background: 'コメント機能は投稿内容をデータベースに保存し、以後のアクセス全員に表示します。' +
      '投稿内容がどのように他の利用者へ表示されるか確認してください。',
    targetUrls: ['/lab/vulnerable/comments', '/lab/safe/comments (修正版・比較用)'],
    hints: [
      '通常のコメントを投稿し、一覧に表示されることを確認しましょう。',
      'HTMLタグを含むコメントを投稿すると、一覧表示時にタグがどう扱われるか確認しましょう。',
      '保存された内容が別のユーザーのブラウザでも実行される場合、格納型XSSとして扱われます。永続化される点が反射型との違いです。',
    ],
    expectedFindings: [
      '脆弱性種別: 格納型XSS (Stored Cross-Site Scripting)',
      '対象: POST /lab/vulnerable/comments, GET /lab/vulnerable/comments',
      '再現: コメント本文にHTML/JSを投稿すると、一覧表示時にエスケープされず全利用者に実行され得る。',
      '影響: 閲覧した全ユーザーのブラウザで任意スクリプトが実行される可能性があり、反射型より影響範囲が広い。',
    ],
    modelAnswer: {
      cwe: 'CWE-79 (Improper Neutralization of Input During Web Page Generation)',
      owasp: 'A03:2021 - Injection',
      summary: '投稿内容を保存する際・表示する際のいずれでもエスケープ処理がなく、' +
        '保存された攻撃コードが閲覧者全員に配信される。',
      remediation: '表示時に必ずHTMLエスケープを行う。加えてリッチテキストを許可する場合は' +
        '許可タグ・属性のホワイトリストで無害化(サニタイズ)する。',
    },
  },
  {
    slug: 'sqli-products',
    title: '入力値検証: 商品検索のSQLインジェクション',
    category: 'sqli',
    difficulty: 'medium',
    background: '商品検索は「隔離されたデモ用データベース」に対してSQLを発行します。' +
      '検索キーワードがSQL文にどのように組み込まれているか確認してください。' +
      '（このデモ用DBはメインアプリのユーザー情報とは完全に分離されています）',
    targetUrls: ['/lab/vulnerable/products?q=...', '/lab/safe/products?q=... (修正版・比較用)'],
    hints: [
      'まずは通常のキーワードで検索し、一致した商品が返ることを確認しましょう。',
      "キーワードにシングルクォート「'」を1つだけ入れて検索するとエラーや挙動の変化が起きないか確認しましょう。",
      "常に真になる条件（例: ' OR '1'='1）を組み立てると、本来一致しないはずの全件が返ってくるか確認しましょう。",
    ],
    expectedFindings: [
      '脆弱性種別: SQLインジェクション (SQL Injection)',
      '対象: GET /lab/vulnerable/products?q=',
      "再現: qパラメータにSQL構文を含めると（例: ' OR '1'='1）意図しない全件取得やクエリ構造の変化が発生する。",
      '影響: このデモ環境では隔離された商品テーブルのみが対象だが、実運用では認証情報等の窃取・改ざんに繋がり得る。',
    ],
    modelAnswer: {
      cwe: 'CWE-89 (Improper Neutralization of Special Elements used in an SQL Command)',
      owasp: 'A03:2021 - Injection',
      summary: '検索キーワードを文字列連結でSQL文に組み込んでいるため、入力値によってSQL構文自体が変化してしまう。',
      remediation: 'プレースホルダを用いたプレパードステートメント（パラメータバインディング）を使用し、' +
        'ユーザー入力とSQL構文を分離する。ORMやクエリビルダを使う場合も生文字列連結を避ける。',
    },
  },
  ...[
    ['csrf', 'CSRF: 状態変更リクエスト', 'csrf', ['/lab/vulnerable/csrf', '/lab/safe/csrf']],
    ['path-traversal', 'パストラバーサル: 仮想ファイルストア', 'path-traversal', ['/lab/vulnerable/files?name=...', '/lab/safe/files?name=...']],
    ['security-headers', 'セキュリティ設定: ヘッダーとCookie', 'security-config', ['/lab/vulnerable/headers', '/lab/safe/headers']],
    ['rate-limit', 'レート制限不足', 'rate-limit', ['/lab/vulnerable/rate-limit', '/lab/safe/rate-limit']],
    ['information-exposure', 'エラー・ログ情報の過剰露出', 'information-exposure', ['/lab/vulnerable/errors', '/lab/safe/errors']],
    ['ssrf-simulator', 'SSRFシミュレータ（ネットワークなし）', 'ssrf', ['/lab/vulnerable/ssrf?url=...', '/lab/safe/ssrf?url=...']],
    ['file-upload-simulator', '安全でないファイルアップロード（模擬）', 'file-upload', ['/lab/vulnerable/upload', '/lab/safe/upload']],
    ['command-injection-simulator', 'コマンドインジェクション（模擬）', 'command-injection', ['/lab/vulnerable/command?command=echo%20hello', '/lab/safe/command?command=echo%20hello']],
  ].map(([slug, title, category, targetUrls]) => ({
    slug, title, category, difficulty: 'medium',
    background: 'ローカル限定の安全な模擬課題です。外部ネットワーク、実ファイル、OSプロセスにはアクセスしません。',
    targetUrls,
    hints: ['脆弱版と修正版のレスポンスを比較してください。', '入力境界と安全な失敗時の挙動を確認してください。'],
    expectedFindings: [`対象: ${targetUrls[0]}`, '脆弱版と修正版で入力検証・安全境界が異なる。'],
    modelAnswer: {
      cwe: '教材固有の模擬課題',
      owasp: 'A05:2021 - Security Misconfiguration',
      summary: `${title}の脆弱版は検証または情報公開の制御が不足しています。`,
      remediation: '許可リスト、境界検証、最小限のエラー情報、監視可能なレート制限を実装する。',
    },
  })),
];

module.exports = { EXERCISES };
