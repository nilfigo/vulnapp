# 学習用・ローカル限定の脆弱性診断教材アプリ。
# node:sqlite (組み込みSQLite) を使うため Node.js 22.5+ が必要。ネイティブビルドは不要。
FROM node:22-slim

# 本教材は外部ネットワークアクセスやOSコマンド実行を行わない設計だが、
# コンテナ内でも不要な特権を持たせないよう非rootユーザーで実行する。
RUN useradd --create-home vulnapp
WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY . .
RUN mkdir -p /app/data && chown -R vulnapp:vulnapp /app

USER vulnapp

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

EXPOSE 3000

# コンテナ外部の利用者がローカルホスト相当としてアクセスする想定。
# 用途はローカル学習のみとし、インターネットへ公開しないこと。
CMD ["node", "server.js"]
