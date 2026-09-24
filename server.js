'use strict';

const { createApp } = require('./src/app');
const { init: initMainDb } = require('./src/db');
const { init: initLabDb } = require('./src/db/labDb');

initMainDb();
initLabDb();

const app = createApp();

const PORT = Number(process.env.PORT) || 3000;
// 明示的に localhost へバインドし、外部ネットワークへの公開を防ぐ。
const HOST = process.env.HOST || '127.0.0.1';

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log('==================================================');
    console.log(' 学習用・ローカル限定 脆弱性診断教材アプリ');
    console.log(` http://${HOST}:${PORT} で起動しました。`);
    console.log(' このアプリは実在サービスへの攻撃には使用できません。');
    console.log('==================================================');
  });
}

module.exports = { app };
