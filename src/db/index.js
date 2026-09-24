'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const { SEED_USERS } = require('../data/users');
const { EXERCISES } = require('../data/exercises');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const isTest = process.env.NODE_ENV === 'test';

// テスト実行時はプロセスごとにインメモリDBを使い、実データを汚さない。
const MAIN_DB_PATH = process.env.APP_DB_PATH || (isTest ? ':memory:' : path.join(DATA_DIR, 'app.db'));

if (MAIN_DB_PATH !== ':memory:' && !fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let db;

function nowIso() {
  return new Date().toISOString();
}

function createSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      display_name TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      exercise_slug TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS findings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      exercise_slug TEXT NOT NULL,
      title TEXT NOT NULL,
      endpoint TEXT NOT NULL,
      steps TEXT NOT NULL,
      impact TEXT NOT NULL,
      severity TEXT NOT NULL,
      remediation TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'submitted',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS progress (
      user_id INTEGER NOT NULL,
      exercise_slug TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'not_started',
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, exercise_slug)
    );
  `);
}

function seedUsers() {
  const insert = db.prepare(
    'INSERT INTO users (username, password, role, display_name, bio) VALUES (?, ?, ?, ?, ?)'
  );
  for (const u of SEED_USERS) {
    insert.run(u.username, u.password, u.role, u.displayName, u.bio);
  }
}

function seedComments() {
  const insert = db.prepare('INSERT INTO comments (user_id, body, created_at) VALUES (?, ?, ?)');
  const alice = db.prepare('SELECT id FROM users WHERE username = ?').get('alice');
  const admin = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
  const ts = nowIso();
  if (admin) insert.run(admin.id, 'ようこそ！コメント欄の挙動を確認してみましょう。', ts);
  if (alice) insert.run(alice.id, 'よろしくお願いします。', ts);
}

function seedProgress() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO progress (user_id, exercise_slug, status, updated_at) VALUES (?, ?, ?, ?)'
  );
  const users = db.prepare('SELECT id FROM users').all();
  const ts = nowIso();
  for (const u of users) {
    for (const ex of EXERCISES) {
      insert.run(u.id, ex.slug, 'not_started', ts);
    }
  }
}

function clearLearnerData() {
  db.exec('DELETE FROM notes;');
  db.exec('DELETE FROM findings;');
  db.exec('DELETE FROM progress;');
  db.exec('DELETE FROM comments;');
}

function clearAll() {
  db.exec('DELETE FROM users;');
  clearLearnerData();
}

function seedAll() {
  seedUsers();
  seedComments();
  seedProgress();
}

function init() {
  db = new DatabaseSync(MAIN_DB_PATH);
  db.exec('PRAGMA foreign_keys = ON;');
  createSchema();
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (userCount === 0) {
    seedAll();
  }
  return db;
}

// 学習者データ（メモ・レポート・進捗・コメント）のみを初期状態へ戻す。
// ユーザーアカウント自体は維持する（ログインし続けられるようにするため）。
function resetLearnerData() {
  clearLearnerData();
  seedComments();
  seedProgress();
}

// アプリ全体（ユーザーを含む）を完全に初期状態へ戻す。
function resetAll() {
  clearAll();
  seedAll();
}

function getDb() {
  if (!db) init();
  return db;
}

module.exports = {
  init,
  getDb,
  resetLearnerData,
  resetAll,
  nowIso,
  MAIN_DB_PATH,
};
