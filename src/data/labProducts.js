'use strict';

// SQLi演習専用・隔離されたデモ商品データ。メインアプリのユーザー/認証情報とは無関係。
const LAB_PRODUCTS = [
  { name: 'ノートパソコン スタンダード', category: '電子機器', price: 89800, description: '学習用の教材ノートPC。' },
  { name: 'ワイヤレスマウス', category: '電子機器', price: 2480, description: '教材アプリのダミー商品です。' },
  { name: '外付けSSD 1TB', category: '電子機器', price: 12800, description: '演習用のダミーデータです。' },
  { name: 'コーヒー豆 ブレンド', category: '食品', price: 980, description: 'サンプルデータのため実在しません。' },
  { name: 'プログラミング入門書', category: '書籍', price: 2600, description: '教材内のダミー書籍データ。' },
  { name: 'セキュリティ診断ハンドブック', category: '書籍', price: 3200, description: '演習用ダミーデータ。' },
];

module.exports = { LAB_PRODUCTS };
