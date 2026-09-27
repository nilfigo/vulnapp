# OllamaをOWASP ZAPのLLM Supportで利用する手順

このマニュアルでは、macOSにOllamaを導入し、OWASP ZAPの **LLM Support** アドオンからローカルLLMとして利用するまでを説明します。

Ollamaをローカルで利用すると、ZAPのHTTP履歴や診断データをクラウドLLMに送らずに、Alertの要約やレポート草案の作成を試せます。

> **対象範囲と注意**
>
> - ZAPによる検査は、自分が明示的に許可を得た対象だけに実行してください。
> - このリポジトリの教材を使う場合は、対象を `http://127.0.0.1:3000` に限定してください。
> - LLM Supportの公開版は初期段階です。LLMの判断や提案は必ず人間が検証してください。
> - 最初はMCPによるツール実行を無効にし、チャットによる分析支援だけを利用することを推奨します。

## 1. 前提条件

- macOS
- [OWASP ZAP Desktop](https://www.zaproxy.org/download/)
- インターネット接続（Ollama本体とモデルを初回取得するため）
- ローカルディスクの空き容量（利用するモデルに依存）

Ollama導入後は、通常 `http://localhost:11434/` でローカルAPIが利用可能になります。

## 2. Ollamaをインストールする

### 公式インストーラーを使う方法

1. [Ollama for macOS](https://ollama.com/download/mac) を開きます。
2. macOS版をダウンロードします。
3. `Ollama.app` を `Applications` フォルダへ移動します。
4. Ollamaを起動します。初回はmacOSの許可ダイアログに従います。

### Homebrewを使う方法

Homebrewを使用している場合は、ターミナルで次を実行します。

```bash
brew install --cask ollama
```

インストール確認:

```bash
ollama --version
```

## 3. モデルを取得して動作確認する

最初は比較的小さなモデルから始めます。例として `qwen2.5:7b` を取得します。

```bash
ollama pull qwen2.5:7b
```

取得済みモデルを確認します。

```bash
ollama list
```

対話実行でモデルが応答することを確認します。

```bash
ollama run qwen2.5:7b
```

入力例:

```text
OWASP ZAPのAlertを読むときに確認すべき項目を3つ挙げてください。
```

終了するには `Ctrl+D` を押します。

> マシンのメモリ容量に応じてモデルを選んでください。利用可能なモデルは [Ollama Library](https://ollama.com/library) で確認できます。

## 4. Ollama APIを確認する

Ollamaアプリを起動すると、通常はローカルAPIが起動します。次のコマンドで確認します。

```bash
curl http://localhost:11434/api/tags
```

取得済みモデルを含むJSONが返れば成功です。

応答しない場合は、Ollamaアプリが起動していることを確認してください。ターミナルで起動する場合は次のコマンドを使います。

```bash
ollama serve
```

この方法で起動した場合は、実行中のターミナルで `Ctrl+C` を押すと停止します。

### 画面例: Ollamaのローカルサービス確認

以下は、Ollamaのバージョン、取得済みモデル `qwen2.5:7b`、ローカルAPIの応答、ZAPへ設定するBase URLをターミナルで確認した例です。表示内容はローカル環境の情報だけであり、APIキーやセッション情報は含めていません。

![Ollamaのローカルサービス確認を表示したターミナル](./images/ollama-terminal-running.png)

*図1: OllamaのローカルサービスとZAP向けBase URLの確認例*

## 5. ZAPへLLM Supportをインストールする

1. ZAP Desktopを起動します。
2. メニューから **Manage Add-ons** を開きます。
3. Marketplaceで **LLM Support** を検索します。
4. アドオンをインストールします。
5. 必要ならZAPを再起動します。

### 画面例: ZAPの起動画面

以下は、macOSで起動したZAP Desktopのウェルカム画面です。初回はここから手動探索または対象を限定した診断を開始できます。対象を追加する前に、Scopeを許可済みのURLだけに設定してください。

![macOSで起動したZAP Desktopのウェルカム画面](./images/zap-running.png)

*図2: 起動済みのZAP Desktop（ZAP 2.17.0）の例*

LLMとのチャットだけを使う場合、MCP Supportアドオンは不要です。LLMからZAPのツールを実行する実験を行う場合だけ、後から **MCP Support** を追加してください。

- [LLM Support](https://www.zaproxy.org/docs/desktop/addons/llm-support/)
- [LLM Support Options](https://www.zaproxy.org/docs/desktop/addons/llm-support/options/)
- [MCP Support](https://www.zaproxy.org/docs/desktop/addons/llm-support/mcp/)

## 6. ZAPにOllamaプロバイダーを追加する

1. ZAPの **Tools** → **Options** を開きます。
2. 左側の一覧から **LLM** を選択します。
3. プロバイダーの追加を選択します。
4. 次の値を設定します。

| 項目 | 設定例 | 備考 |
|---|---|---|
| Name | `Local Ollama` | 任意の識別名 |
| Provider | `Ollama` | プロバイダー種別 |
| Base URL | `http://localhost:11434/` | ローカルAPIのURL |
| API Key | 空欄 | 通常のローカルOllamaでは不要 |
| Model | `qwen2.5:7b` | `ollama list` に表示される名前 |
| Timeout | `60` | まずは既定値から開始 |
| Trusted | 有効化を検討 | 下記の注意を必ず確認 |

![Add Model Provider](./images/zap-llm-dialog.png)

*図3: LLMプロバイダーを追加する「Add Model Provider」ダイアログ*

![オプション＞LLM](./images/zap-options-llm.png)

*図4: ZAPの「オプション > LLM」でOllamaプロバイダーを設定する画面*

### Trustedの注意

`Trusted` は重要な権限境界です。Trustedにすると、LLMへ渡せる情報量が増え、MCP連携時にはツール利用も可能になります。

ローカルOllamaを使う場合でも、最初は次の運用を推奨します。

- Trustedの利用目的を理解してから有効化する
- MCPのツール利用は無効のままにする
- HTTPリクエスト／レスポンスをLLMに渡す前に、Cookie、Authorization、APIキー、個人情報を除去する

## 7. LLM Chatで接続を確認する

1. ZAPの **LLM Chat** タブを開きます。
2. 作成した `Local Ollama` プロバイダーを選択します。
3. 次のような一般的な質問を送信します。

```text
あなたはWebアプリケーションの脆弱性診断を補助するアシスタントです。
外部URLへのアクセスやツール実行は行わず、日本語で簡潔に回答してください。
```

応答が返れば接続成功です。

### 接続できない場合の確認項目

1. Ollama APIが応答するか確認します。

   ```bash
   curl http://localhost:11434/api/tags
   ```

2. モデル名が一致するか確認します。

   ```bash
   ollama list
   ```

3. ZAPの `Base URL` が `http://localhost:11434/` であることを確認します。
4. モデルの初回ロードには時間がかかるため、Timeoutを一時的に増やして再試行します。
5. ZAPのOutputタブに接続エラーが出ていないか確認します。出力を共有する場合、トークンやセッション情報を含めないでください。

## 8. vulnappを対象に安全に試す

このリポジトリの教材アプリを使う場合は、Docker Composeで起動します。

```bash
npm run docker:up
```

バックグラウンドで起動する場合:

```bash
npm run docker:up:d
```

演習後は必ず停止します。

```bash
npm run docker:down
```

ZAPでは、対象スコープを次だけに限定してください。

```text
http://127.0.0.1:3000
```

最初は、スキャンの自動操作ではなく、次のような受動的な補助をLLMに依頼します。

```text
次のZAP Alertについて、事実と推測を分けて日本語のレポート草案を作成してください。

1. 脆弱性名
2. 対象URL
3. 観測した事実
4. 想定される影響
5. 深刻度の根拠
6. 修正案
7. 修正後の確認方法

不明な点は推測せず、「要確認」と明記してください。
```

実装済みの課題別の検出方法・レポート例は、[脆弱性診断ガイド](./vulnerability-detection-guide.md)も参照してください。

## 9. MCPを有効化する場合

MCPを利用すると、LLMがZAPのSpiderやActive Scanなどのツールを呼び出せます。これは便利な一方で、LLMへの入力や対象アプリのレスポンスに含まれるプロンプトインジェクションの影響を受ける可能性があります。

MCPを試す場合は、以下を守ってください。

1. ZAPのScopeを `http://127.0.0.1:3000` のみに固定する。
2. ローカルOllamaプロバイダーを使用していることを確認する。
3. Trustedとツール利用は、演習中だけ有効にする。
4. Spiderの結果を人間が確認してから、必要な対象だけを個別に診断する。
5. LLMに「このスコープ外のURLへアクセスしない」と明示する。
6. 演習終了後、MCPのツール利用を無効化する。

> LLMの提案は承認ではありません。SpiderやActive Scanなど、ネットワークアクセスを伴う操作の最終判断は利用者が行ってください。

## 10. 終了と後片付け

- `vulnapp` をバックグラウンド起動した場合は、`npm run docker:down` を実行します。
- Ollamaアプリが不要になったら終了します。
- `ollama serve` を手動起動した場合は、そのターミナルで `Ctrl+C` を押します。
- ZAPのScope、MCPツール利用、Trusted設定を見直し、次回の対象に設定が残らないよう確認します。

## 11. 参考資料

- [Ollama Download](https://ollama.com/download/mac)
- [Ollama Library](https://ollama.com/library)
- [OWASP ZAP LLM Support](https://www.zaproxy.org/docs/desktop/addons/llm-support/)
- [OWASP ZAP LLM Support Options](https://www.zaproxy.org/docs/desktop/addons/llm-support/options/)
- [OWASP ZAP MCP Support](https://www.zaproxy.org/docs/desktop/addons/llm-support/mcp/)
