'use strict';

// 教材用の固定アカウント。実運用のパスワード管理には絶対に使わないこと。
// パスワードは教材の分かりやすさのため平文で保持している（学習用ローカル専用）。
const SEED_USERS = [
  { username: 'alice', password: 'alice-pass', role: 'student', displayName: 'Alice (受講者)', bio: '診断演習を進めています。' },
  { username: 'bob', password: 'bob-pass', role: 'student', displayName: 'Bob (受講者)', bio: 'IDOR演習の被害者役です。ここには他人に見られたくないメモがあります。' },
  { username: 'admin', password: 'admin-pass', role: 'admin', displayName: 'Admin (管理者)', bio: '教材の管理者アカウントです。' },
];

module.exports = { SEED_USERS };
