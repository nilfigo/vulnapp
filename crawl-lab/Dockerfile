# クローリング検証用アプリ（crawl-lab）。学習用・ローカル限定。
# PHPの組み込みサーバで動かす。データベースは使わない。
FROM php:8.3-cli

RUN useradd --create-home crawllab
WORKDIR /app
COPY router.php ./
COPY src ./src
COPY public ./public
RUN chown -R crawllab:crawllab /app

USER crawllab

# クローラが同時に複数のリクエストを送っても詰まらないよう、ワーカーを増やす
ENV PHP_CLI_SERVER_WORKERS=4

EXPOSE 8080
CMD ["php", "-S", "0.0.0.0:8080", "-t", "public", "router.php"]
