'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const { LAB_PRODUCTS } = require('../data/labProducts');

// SQLインジェクション演習専用の隔離データベース。
// メインアプリのユーザー/セッション/レポートDBとは完全に別ファイル・別接続にすることで、
// 演習中にどのような文字列を入力しても学習進捗やアカウント情報には到達できないようにしている。
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const isTest = process.env.NODE_ENV === 'test';
const LAB_DB_PATH = process.env.LAB_DB_PATH || (isTest ? ':memory:' : path.join(DATA_DIR, 'lab.db'));

if (LAB_DB_PATH !== ':memory:' && !fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let labDb;

function createSchema() {
  labDb.exec(`
    CREATE TABLE IF NOT EXISTS lab_products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      description TEXT NOT NULL
    );
  `);
}

function seed() {
  const insert = labDb.prepare(
    'INSERT INTO lab_products (name, category, price, description) VALUES (?, ?, ?, ?)'
  );
  for (const p of LAB_PRODUCTS) {
    insert.run(p.name, p.category, p.price, p.description);
  }
}

function init() {
  labDb = new DatabaseSync(LAB_DB_PATH);
  createSchema();
  const count = labDb.prepare('SELECT COUNT(*) AS c FROM lab_products').get().c;
  if (count === 0) {
    seed();
  }
  return labDb;
}

function resetLabData() {
  labDb.exec('DELETE FROM lab_products;');
  seed();
}

function getLabDb() {
  if (!labDb) init();
  return labDb;
}

module.exports = { init, getLabDb, resetLabData, LAB_DB_PATH };
