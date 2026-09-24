'use strict';

const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const session = require('express-session');

const { loadUser } = require('./middleware/auth');
const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const exerciseRoutes = require('./routes/exercises');
const noteRoutes = require('./routes/notes');
const findingRoutes = require('./routes/findings');
const progressRoutes = require('./routes/progress');
const resetRoutes = require('./routes/reset');
const labProfileRoutes = require('./routes/lab/profile');
const labSearchRoutes = require('./routes/lab/search');
const labCommentsRoutes = require('./routes/lab/comments');
const labProductsRoutes = require('./routes/lab/products');
const phase23Routes = require('./routes/lab/phase23');

function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.use(
    session({
      name: 'vulnapp.sid',
      secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        // ローカル学習用のためHTTPSを前提にしない(secure: false)。
        secure: false,
      },
    })
  );

  app.use(loadUser);

  // 明示的な「学習用・ローカル限定」の注意をレスポンスヘッダにも付与する。
  app.use((req, res, next) => {
    res.setHeader('X-VulnApp-Notice', 'local-learning-only');
    next();
  });

  app.use('/', healthRoutes);
  app.use('/', authRoutes);
  app.use('/', exerciseRoutes);
  app.use('/', noteRoutes);
  app.use('/', findingRoutes);
  app.use('/', progressRoutes);
  app.use('/', resetRoutes);

  // 脆弱ルートは /lab/vulnerable/*、修正済みルートは /lab/safe/* に明示的に分離する。
  app.use('/', labProfileRoutes);
  app.use('/', labSearchRoutes);
  app.use('/', labCommentsRoutes);
  app.use('/', labProductsRoutes);
  app.use('/', phase23Routes.router);

  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  });

  return app;
}

module.exports = { createApp };
