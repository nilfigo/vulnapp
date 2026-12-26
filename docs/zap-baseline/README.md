# ZAPのベースラインスキャンをGitHub Actionsで動かす例

書籍のコラム「ZAPのベースラインスキャンを動かす」（「内製化の体制と進め方」の章）で扱った、ZAPのベースラインスキャンの設定例です。実際に動く形で置いてあります。

| ファイル | 内容 |
|---|---|
| `.github/workflows/zap-baseline.yml` | GitHub Actionsのワークフロー |
| `.zap/rules.tsv` | 書籍に載せた設定。検出が残るので、CIは失敗する |
| `.zap/rules-all-decided.tsv` | 検出された8つのルールすべてに判定を書いた設定。CIは成功する |

スキャンの対象は、ランナーの中の `127.0.0.1` で起動したOWASP Juice Shopです。外部のサイトには実行しません。自分で試すときも、対象は自分が管理している環境に限ってください。

## 判定と結果

| 残った判定 | スキャンの終了コード | CIの結果 |
|---|---|---|
| FAILが1件以上ある | 1 | 失敗 |
| FAILはなく、WARNがある | 2 | 失敗 |
| IGNOREとINFOだけ | 0 | 成功 |

設定ファイルに書いていないルールは、WARNとして扱われます。

## 手元で動かす

OWASP Juice Shopを `127.0.0.1:3000` で起動した状態で、このリポジトリのルートで実行します。

```bash
docker run --rm -v "$(pwd)":/zap/wrk:rw ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3000 -c .zap/rules.tsv -r report.html
```

`host.docker.internal` は、Docker Desktopで、コンテナーの中から手元のマシンを指す名前です。
