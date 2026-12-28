# 学習環境の構築手順

書籍『AI時代の脆弱性診断の進め方』の演習で使う、学習環境の作り方です。書籍の付録「学習環境の構築手順」から案内しているページです。この付録がない版では、「学習環境と道具」の章の「環境を作る流れとサポートページ」から案内しています。

- 手順は、手元の学習環境（`127.0.0.1`）で動かすことを前提にしています。他人のシステムには使わないでください
- ツールの画面や手順は、版によって変わります。確認した時点は、それぞれの手順に書いてあります。うまくいかないときは、各ツールの公式ドキュメントも確認してください
- 文中の「書籍の『…』」は、書籍の章や節の名前です

このページでは、本書の演習で使う学習環境の作り方を示します。やられアプリの起動（「やられアプリの起動」）とプロキシツールの導入（「プロキシツールの導入」）は、具体的な手順を画面とあわせて載せました。

書籍の「対象収集」の章で自動クローリングを試す手順（「自動クローリングの試行」）と、書籍の「対象精査」の章で使うクローリング検証用アプリの起動手順（「クローリング検証用アプリの起動」）も、後半にまとめています。書籍の「対象収集」の章で履歴を管理表の形に書き出すスクリプトは、最後の「履歴を管理表の形に書き出すスクリプト」に載せました。管理表をスプレッドシートで作る手順（「管理表の作り方」）と、書籍の「診断準備」の章で紹介しているヒアリングフォームの設問（「ヒアリングフォームの設問」）も載せています。WSTGの検査項目に本書の型を当てはめた一覧（「WSTG v4.2の項目と本書の型」）は、末尾にあります。その手前に、診断項目表をスプレッドシートで公開している場所（「診断項目表のスプレッドシート」）も載せました。動作確認（「動作確認」）とつまずいたときの調べ方（「つまずいたときの調べ方」）は、流れと注意点にとどめました。

## 全体の流れ

1. コンテナー環境を用意する
2. やられアプリを起動する
3. 学習用ブラウザーを用意する
4. プロキシツールを導入する
5. ブラウザーの通信をプロキシ経由にする
6. 証明書を学習用ブラウザーにだけ入れる
7. 通信が見えることを確認する

本書では、Burp Suiteに付属のブラウザーを使って、3から6をまとめて省きます（「プロキシツールの導入」）。書籍の「対象収集」の章と書籍の「対象精査」の章の演習では、「自動クローリングの試行」と「クローリング検証用アプリの起動」の環境も使います。

## やられアプリの起動

本書ではOWASP Juice Shop[^juiceshop]を使います。コンテナーイメージが公開されているため、Dockerが動く環境さえあれば、起動はコマンド1つで済みます。

ここでは、Dockerを動かす環境の用意、OWASP Juice Shopの起動、ブラウザーでのアクセスの順に進めます。手順は2026年9月時点の公式ドキュメントと、実際の動作で確認したものです。画面の表示や必要な条件は版によって変わるため、うまくいかないときは公式ドキュメントを確認してください。

[^juiceshop]: [https://owasp.org/www-project-juice-shop/](https://owasp.org/www-project-juice-shop/)

### Dockerを動かす環境の用意
WindowsとmacOSでは、Docker Desktop[^dockerdesktop]を使うのが手軽です。コンテナーを動かすための仕組みがひとまとめになっています。

Docker Desktopは、個人での利用、教育目的、従業員250人未満かつ年間売上1,000万ドル未満の組織での利用であれば無償です。勤務先のPCで使う場合は、組織の規模によって有償の契約が必要になるので、事前に確認してください[^dockerlicense]。

[^dockerdesktop]: [https://docs.docker.com/desktop/](https://docs.docker.com/desktop/)
[^dockerlicense]: [https://docs.docker.com/subscription/desktop-license/](https://docs.docker.com/subscription/desktop-license/)

#### macOSの場合
対象は、最新のmacOSと、その前の2つのメジャーバージョンです。メモリは4GB以上が必要です[^dockermac]。

1. Docker Desktopの公式サイトから、Macのチップに合ったインストーラー（`Docker.dmg`）をダウンロードします。Apple silicon用とIntel用があります
2. `Docker.dmg` をダブルクリックして開き、Dockerのアイコンを「アプリケーション」フォルダーにドラッグします
3. 「アプリケーション」フォルダーの `Docker.app` をダブルクリックして起動します
4. 利用規約（Docker Subscription Service Agreement）が表示されたら、内容を確認して「Accept」を選びます
5. 設定の選択では推奨設定を選び、「Finish」を選びます。パスワードを求められたら、Macのログインパスワードを入力します

[^dockermac]: [https://docs.docker.com/desktop/setup/install/mac-install/](https://docs.docker.com/desktop/setup/install/mac-install/)

#### Windowsの場合
Windows版はWSL 2（Windows上でLinuxを動かす仕組み）の上で動きます。必要な条件は次のとおりです[^dockerwin]。

- Windows 10 64ビット版の22H2（ビルド19045）以降、またはWindows 11 64ビット版の23H2（ビルド22631）以降
- WSL 2.1.5以降
- メモリ8GB以上
- BIOS/UEFIでハードウェア仮想化が有効になっていること

公式ドキュメントの要件の欄に挙がっているエディションは、Enterprise、Pro、Educationです。Homeは要件の欄にありませんが、同じページに「HomeとEducationのエディションで動かせるのはLinuxコンテナーだけ」という注記があります。OWASP Juice ShopはLinuxコンテナーなので、この注記の範囲に収まります。Homeで動かす場合は、公式ドキュメントで最新の要件を確かめてください。

1. スタートメニューで「PowerShell」を右クリックし、「管理者として実行」を選びます
2. 次のコマンドでWSLを入れ、最新の状態にします。再起動を求められたら、PCを再起動します

    ```
    wsl --install
    wsl --update
    ```

    `wsl --install` では、Ubuntuも一緒に入り、Linux用のユーザー名とパスワードの作成を求められることがあります。Docker Desktopの動作には関係しないので、任意の名前とパスワードで作って構いません。

3. Docker Desktopの公式サイトから、Windows用のインストーラー（`Docker Desktop Installer.exe`）をダウンロードします
4. インストーラーを実行します。設定画面では「Use WSL 2 instead of Hyper-V」にチェックが入った状態で進めます
5. インストールが終わったら、スタートメニューで「Docker Desktop」を探して起動します
6. 利用規約（Docker Subscription Service Agreement）が表示されたら、内容を確認して「Accept」を選びます

[^dockerwin]: [https://docs.docker.com/desktop/setup/install/windows-install/](https://docs.docker.com/desktop/setup/install/windows-install/)

#### 動作の確認
Docker Desktopを起動した状態で、ターミナル（macOS）またはPowerShell（Windows）で次のコマンドを実行します。

```
docker version
```

出力に `Client:` と `Server:` の両方が表示されれば、コンテナーを動かす準備ができています。`Server:` が表示されずにエラーになるときは、Docker Desktopがまだ起動しきっていません。少し待ってから、もう一度実行してください。

起動の途中でDockerのアカウントへのサインインを勧められることがあります。OWASP Juice Shopのような公開イメージを使うだけなら、サインインしなくても構いません。

### OWASP Juice Shopの起動
ターミナルまたはPowerShellで、次の2つのコマンドを順に実行します。OWASP Juice ShopのGitHubリポジトリ[^juiceshopdocker]に書かれている手順と同じですが、本書で確かめた版（v20.2.0）をタグで指定しています。タグを付けずに取得すると、その時点の最新版になり、画面や挙動が本書とずれることがあります。

```
docker pull bkimminich/juice-shop:v20.2.0
docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop:v20.2.0
```

1行目はイメージを取得するコマンドで、初回は数百MBのダウンロードが発生します。2行目がOWASP Juice Shopを起動するコマンドです。2行目の指定には、それぞれ次の意味があります。

- **`--rm`**：OWASP Juice Shopを止めると、コンテナーが自動で削除されます。次に起動したときは、いつでも初期状態から始まります。壊しても作り直せる状態（書籍の「作り直せる状態の確保」（「学習環境と道具」の章））が、このオプション1つで手に入ります。

- **`-p 127.0.0.1:3000:3000`**：自分のPCの3000番ポートを、コンテナーの3000番ポートにつなぎます。`127.0.0.1` を付けることで、同じネットワークにいる他のPCからは接続できなくなります。下の注意書きにある「ローカルからのみ到達できる構成」は、この指定で実現しています。

起動すると、ログが流れます。最後に次の行が出れば起動は完了です。

```
info: Server listening on port 3000
```

途中に `warn:` で始まる行がいくつか出ます。AIやブロックチェーンを使う一部の問題（チャレンジ）の外部サービスが設定されていない、という警告です。OWASP Juice Shopの起動には影響しません。

止めるときは、ログが流れているターミナルで `Ctrl` キーを押しながら `C` キーを押します。もう一度使うときは、2行目のコマンドだけを実行します。

[^juiceshopdocker]: [https://github.com/juice-shop/juice-shop#docker-container](https://github.com/juice-shop/juice-shop#docker-container)

### ブラウザーからのアクセス
OWASP Juice Shopを起動したまま、ブラウザーで次のアドレスを開きます。この時点ではプロキシを通さないので、ふだん使っているブラウザーで構いません。`https` ではなく `http` です。

```
http://localhost:3000
```

はじめてアクセスすると、次の画面になります。

<img src="images/imageD_1.png" alt="OWASP Juice Shopの初回アクセス時の画面" width="70%">

*OWASP Juice Shopの初回アクセス時の画面*

中央にOWASP Juice Shopの紹介、右下にCookieの案内、下部に言語の通知が重なって表示されます。紹介の「Dismiss」と、Cookieの案内の「Me want it!」を選んで閉じます。言語の通知は、そのままでも操作に支障はありません。

閉じると、商品の一覧が表示されます。この画面が出れば、やられアプリの準備は完了です。

<img src="images/imageD_2.png" alt="案内を閉じた後のトップ画面" width="70%">

*案内を閉じた後のトップ画面*

この時点では、ブラウザーはOWASP Juice Shopに直接つながっています。通信をプロキシツール経由にする設定は、「プロキシツールの導入」で行います。

### 外部への通信を止めた起動
本書の演習は、この項の構成で起動して進めることをおすすめします。とくに書籍の「SSRF」（「脆弱性の型の見方」の章）を試すときは、必ずこの構成で起動してください。SSRFに使う受け手の足し方は、次の項で説明します。

ここまでの起動方法では、OWASP Juice Shopのコンテナーからインターネットへ自由に通信できます。実際にOWASP Juice Shopは、起動するたびに外部のサービス（`www.alchemy.com`）へ接続を試みています。SSRFのようにサーバーからリクエストを送らせる脆弱性を練習すると、そのリクエストが本当に外へ出ていきます（書籍の「隔離の考え方」（「学習環境と道具」の章））。

これを防ぐには、OWASP Juice Shopを外につながらないネットワークに置きます。ただし、Dockerでそうしたネットワークにつないだコンテナーは、`-p` でポートを公開しても自分のPCから接続できなくなります。そこで、外につながらないネットワークと自分のPCの両方に接する中継役のコンテナーを1つ置き、ブラウザーからの接続だけを受け渡させます。中継役には、Webサーバーとして広く使われているnginxの公式イメージを使います。

2つのコンテナーをまとめて扱うため、Docker Desktopに同梱されているDocker Composeを使います。作業用のフォルダー（例：`juice-shop`）を作り、次の2つのファイルを置きます。1つ目は `compose.yaml` です。

```
services:
  juice-shop:
    image: bkimminich/juice-shop:v20.2.0
    networks:
      - isolated

  gateway:
    image: nginx:stable-alpine
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    ports:
      - "127.0.0.1:3000:3000"
    networks:
      - isolated
      - outside
    depends_on:
      - juice-shop

networks:
  isolated:
    internal: true
  outside: {}
```

`internal: true` が、外につながらないネットワークを作る指定です。OWASP Juice Shopはこのネットワーク（`isolated`）にだけつなぎます。中継役の `gateway` は両方のネットワークにつながり、`127.0.0.1:3000` で受けた接続をOWASP Juice Shopへ渡します。`127.0.0.1` の意味は `docker run` の `-p` と同じです。

2つ目は、中継のしかたを書いた `nginx.conf` です。受け取った通信を、中身に手を加えずにOWASP Juice Shopの3000番ポートへ流します。

```
events {}

stream {
  server {
    listen 3000;
    proxy_pass juice-shop:3000;
  }
}
```

ファイル名の拡張子が `.yaml` と `.conf` になっていることを確かめてください。Windowsのメモ帳で保存すると、`.txt` が付くことがあります。`compose.yaml` の字下げは半角スペースです。PDFからコピーした場合は、字下げが崩れていないかも確かめます。

ファイルを置いたら、ターミナルまたはPowerShellでそのフォルダーに移動し、次のコマンドを実行します。前項の `docker run` で起動したOWASP Juice Shopが動いていれば、先に止めておきます。どちらも3000番ポートを使うため、同時には起動できません。

```
docker compose up
```

ログが流れ、`info: Server listening on port 3000` が出れば起動は完了です。ブラウザーでは、これまでと同じ `http://localhost:3000` でアクセスできます。

外への通信が止まっていることは、起動時のログで確かめられます。次の行が出ていれば、OWASP Juice Shopから `www.alchemy.com` へ接続できていません。行の先頭には、コンテナーの名前（`juice-shop-1  |`）が付きます。

```
warn: Domain https://www.alchemy.com/ is not reachable (WARNING)
```

`docker run` で起動したときは、同じ箇所に `info: Domain https://www.alchemy.com/ is reachable (SUCCESS)` と出ます。見比べると違いがわかります。

止めるときは、`Ctrl` キーを押しながら `C` キーを押した後、同じフォルダーで次のコマンドを実行します。

```
docker compose down
```

これでコンテナーとネットワークが削除され、次に `docker compose up` を実行したときは初期状態から始まります。`docker run` の `--rm` と同じ状態を、このコマンドで作ります。

### SSRFの受け手の追加
書籍の「SSRF」（「脆弱性の型の見方」の章）を試すときは、前項の構成に、リクエストを受けるだけのコンテナーを1つ足します。OWASP Juice Shopに送らせたリクエストの行き先です。外につながらないネットワークの中に置くので、リクエストが外へ出ていくことはありません。

前項の `compose.yaml` の `services:` の中に、次の `receiver` を書き足します。字下げは `gateway` と揃えます。

```
  receiver:
    image: nginx:stable-alpine
    networks:
      - isolated
```

受け手にも、中継役と同じnginxの公式イメージを使います。設定ファイルは要りません。nginxは届いたリクエストを1件ずつログに書き出すので、どこから何が届いたかをログで確かめられます。

`ports:` を書いていないことに注意してください。受け手は外につながらないネットワーク（`isolated`）にだけつながっていて、自分のPCからは接続できません。同じネットワークにいるOWASP Juice Shopからは、`http://receiver/` で届きます。Docker Composeでは、サービスの名前がそのままホスト名になるためです。

書き足したら、前項と同じく `docker compose up` で起動します。受け手のログには、行の先頭に `receiver-1  |` が付きます。ほかのログに紛れて見づらいときは、別のターミナルで同じフォルダーに移動し、次のコマンドで受け手のログだけを表示します。

```
docker compose logs -f receiver
```

`-f` を付けると、新しいログが出るたびに表示を続けます。止めるときは `Ctrl` キーを押しながら `C` キーを押します。

### 起動後に確認すること

- ブラウザーからアクセスできるか
- 外部ネットワークへ出ていく設定になっていないか（前項のログで確かめられます）
- 壊したときに作り直せるか

注意：やられアプリは意図的に脆弱に作られています。外部からアクセスできる場所に置かないでください。ローカルからのみ到達できる構成にします。

## プロキシツールの導入
プロキシツールにはBurp Suite Community Editionを使います。この道具を選んだ理由と、有償版との違いは書籍の「道具の選定」（「学習環境と道具」の章）で述べました。

ここでは、Burp Suiteの入手とインストール、はじめての起動、付属のブラウザーでOWASP Juice Shopを開くところまでを進めます。手順は、2026年11月時点の最新版である2026.11.2で確認したものです。

Burp Suiteは2026.4から、Community EditionとProfessionalで共通のインストーラーを使うようになりました。どちらを使うかは、インストール後にはじめて起動したときに選びます。以前の版の解説記事では、Community Edition専用のインストーラーを入手する手順になっていることがあるので注意してください。

### Burp Suiteの入手
公式サイトのダウンロードページ[^burpdownloads]を開きます。

<img src="images/imageD_3.png" alt="Burp Suiteのダウンロードページ（macOS）" width="70%">

*Burp Suiteのダウンロードページ（macOS）*

アクセスしたPCのOSに合ったボタンが表示されます。macOSではApple silicon用とIntel用、Windowsではx64用とARM用があります。自分のPCに合ったものを選んでダウンロードしてください。ほかのOS用のファイルは、ページの下にある一覧から選べます。

製品紹介のページからたどると、メールアドレスの入力欄が表示されることがあります。入力しなくても、ダウンロードページから直接入手できます。

[^burpdownloads]: [https://portswigger.net/burp/downloads](https://portswigger.net/burp/downloads)

### インストール

#### macOSの場合
1. ダウンロードしたdmgファイル（`burpsuite_macos_arm64_v2026_11_2.dmg` のような名前）をダブルクリックして開きます
2. 表示されたウィンドウで、`Burp Suite.app` を「アプリケーション」フォルダーにドラッグします
3. 「アプリケーション」フォルダーの `Burp Suite.app` をダブルクリックして起動します。インターネットからダウンロードしたアプリケーションであることの確認が表示されたら、「開く」を選びます

2026.3以前の版を入れている場合、古い版は `Burp Suite Community Edition.app` という名前で残ります。新しい版とは別のアプリケーションとして並ぶので、どちらを起動しているか確かめてください。

#### Windowsの場合
1. ダウンロードしたインストーラー（`burpsuite_windows-x64_v2026_11_2.exe` のような名前）をダブルクリックして実行します。変更を許可するかどうかの確認が表示されたら、「はい」を選びます
2. セットアップウィザードが表示されます。インストール先などの設定は既定のままでよいので、「Next」を選んで進めます
3. 最後の画面で「Run Burp Suite」にチェックが入っていることを確かめて、「Finish」を選びます。Burp Suiteが起動します

次からは、スタートメニューで「Burp Suite」を探して起動します。

### Burp Suiteの初回起動
ここからの画面は、macOSとWindowsで共通です。

1. 利用規約（Terms and Conditions）が表示されます。内容を確認して「I Accept」を選びます
2. エディションを選ぶ画面になります。下の「Continue with Burp Suite Community Edition」を選びます。上のProfessionalは有償版です
3. プロジェクトを選ぶ画面になります。「Temporary project in memory」が選ばれた状態のまま、「Next」を選びます
4. 設定を選ぶ画面になります。「Use Burp defaults」が選ばれた状態のまま、「Start Burp」を選びます

手順2から4の画面は次のとおりです。

<img src="images/imageD_4.png" alt="手順2：エディションの選択画面" width="40%">

*手順2：エディションの選択画面*

<img src="images/imageD_5.png" alt="手順3：プロジェクトの選択画面" width="70%">

*手順3：プロジェクトの選択画面*

<img src="images/imageD_6.png" alt="手順4：設定の選択画面" width="70%">

*手順4：設定の選択画面*

Community Editionで使えるのは、手順3の一時的なプロジェクト（Temporary project）だけです。Burp Suiteを閉じると、それまでの通信の履歴は消えます（書籍の「無償版と有償版」（「学習環境と道具」の章））。残したい通信は、閉じる前に書き出しておきます（書籍の「ツールから取り出すもの」（「診断実施」の章））。

「Start Burp」を選ぶと、Burp Suiteの本体の画面が開きます。

### 待ち受けの確認
画面上部の「Proxy」タブを選びます。

<img src="images/imageD_7.png" alt="Proxyタブの上部" width="100%">

*Proxyタブの上部*

左上のボタンが「Intercept off」になっていることを確かめてください。これは、通信を途中で止めずに流している状態です。「Intercept on」にすると、ブラウザーからのリクエストがBurp Suiteで止まります。ページがいつまでも表示されないときは、まずここを確認します。

続けて、同じ行にある「Proxy settings」を選びます。設定の画面が開き、「Proxy listeners」の表に `127.0.0.1:8080` が表示されます。

<img src="images/imageD_8.png" alt="Proxy listenersの表" width="90%">

*Proxy listenersの表*

Burp Suiteは、このアドレスでブラウザーからの接続を待ち受けています。`127.0.0.1` なので、自分のPCからしか接続できません。「Running」の列にチェックが入っていれば、待ち受けは動いています。ほかのソフトウェアが8080番ポートを使っていると、チェックは外れたままになります。

#### 待ち受けのポートの変更
8080番ポートはBurp Suiteの既定ですが、このまま使うよりも別の番号に変えておくことを勧めます。8080は、ほかのソフトウェアもよく使う番号だからです。手元で動かすWebサーバーや開発用のサーバーには、8080で待ち受けるものが多くあります。ZAPも既定では8080を使います。Burp Suiteを2つ同時に起動するときも、2つ目は8080で待ち受けられません。8080のままだと、何かと重なるたびに番号を変えることになります。

変える先は、OSがエフェメラルポートに使う範囲から選びます。エフェメラルポートは、外へ通信するときの送り元として、OSがその場で割り当てる番号です。決まった番号で待ち受けるサービスには使われていないので、主なサービスが使う番号を知らなくても重なりにくくなります。範囲はOSによって違い、macOSとWindowsは49152〜65535、Linuxは32768〜60999です。どのOSでも範囲に入る49152〜60999から選べば、PCを替えても同じ番号を使えます。ここでは例として51080にします。

1. 「Proxy listeners」の表で `127.0.0.1:8080` の行を選び、「Edit」を選びます
2. 「Edit proxy listener」の画面が開きます。「Binding」タブの「Bind to port」を `51080` に書き換えます。「Bind to address」は「Loopback only」のままにします
3. 「OK」を選びます。表が `127.0.0.1:51080` に変わり、「Running」の列にチェックが入れば完了です

<img src="images/imageD_9.png" alt="手順2：「Bind to port」の書き換え" width="50%">

*手順2：「Bind to port」の書き換え*

付属のブラウザーは、変えたポートに自動でつながります。ブラウザーの設定に手を入れる必要はありません。

エフェメラルポートの範囲は、OSが送り元に使う番号でもあります。選んだ番号がたまたま使われていたり、Windowsでは、Docker Desktopなどが範囲の一部をまとめて確保していたりして、待ち受けられないことがあります。Windowsで確保されている範囲は、PowerShellで `netsh interface ipv4 show excludedportrange protocol=tcp` を実行すると確かめられます。

待ち受けられないときは、「OK」を選んだ直後に次のメッセージが出ます。

<img src="images/imageD_10.png" alt="ポートが使用中のときのメッセージ" width="70%">

*ポートが使用中のときのメッセージ*

「Close」を選ぶと、表は書き換えた番号のまま、「Running」のチェックが外れた状態になります。

<img src="images/imageD_11.png" alt="待ち受けに失敗したときの表" width="100%">

*待ち受けに失敗したときの表*

この場合は、もう一度「Edit」を選び、範囲の中で別の番号に書き換えます。番号を書き換えただけでは待ち受けは始まらないので、最後に「Running」の列のチェックを入れ直してください。チェックが入ったままになれば、待ち受けは動いています。

「Proxy listeners」の欄の右上には「Project setting」と出ています。この設定はプロジェクトに属するので、一時的なプロジェクトしか使えないCommunity Editionでは、Burp Suiteを起動し直すと8080に戻ります。毎回書き換える手間を省くには、設定をファイルに保存しておきます。

1. 「Proxy listeners」の左にある歯車のボタンを選び、「Save settings」を選びます。保存先とファイル名を決めて保存します
2. 次に起動するときは、設定を選ぶ画面（「Burp Suiteの初回起動」の手順4）で「Load from configuration file」を選びます。「Choose file...」で保存したファイルを選んでから、「Start Burp」を選びます

確かめたら、設定の画面を閉じます。macOSでは左上の赤いボタン、Windowsでは右上の「×」で閉じます。

### 付属のブラウザーでのOWASP Juice Shopの表示
Burp Suiteには、Chromiumをもとにした専用のブラウザーが付属しています。このブラウザーは、最初からBurp Suiteを経由して通信するよう設定されています。HTTPSの通信を復号するための証明書も、あらかじめ信頼した状態です。「全体の流れ」の3〜6番の手順を、まとめて省けます。

1. OWASP Juice Shopを起動しておきます（「やられアプリの起動」）
2. 「Proxy」タブの「Intercept」の画面で、「Open browser」を選びます。付属のブラウザーが開きます
3. アドレス欄に `http://localhost:3000` と入力します。「やられアプリの起動」と同じ画面が表示されるので、同じように案内を閉じます
4. Burp Suiteに戻り、「Proxy」タブの「HTTP history」を選びます

<img src="images/imageD_12.png" alt="HTTP historyに並んだOWASP Juice Shopとの通信" width="100%">

*HTTP historyに並んだOWASP Juice Shopとの通信*

`http://localhost:3000` 宛ての通信が並んでいれば、ブラウザーの通信がBurp Suiteを経由しています。プロキシツールの導入はこれで完了です。

付属のブラウザーは手軽な反面、一部のWebアプリケーションが正常に動作しないことがあります。うまく動かないときは、学習用に用意したブラウザーを、Burp Suiteを経由するよう設定して使います。設定の手順は、PortSwiggerの公式ドキュメント[^burpbrowser]に従ってください。そのとき、次の2点に注意します。

- FirefoxやChromeは、既定では `localhost` や `127.0.0.1` 宛ての通信をプロキシに通しません。Firefoxでは、アドレス欄に `about:config` と入力し、`network.proxy.allow_hijacking_localhost` を `true` にします
- 学習を終えたら、プロキシの設定を元に戻します（書籍の「プロキシ設定の残留」（「法と倫理」の章））

[^burpbrowser]: [https://portswigger.net/burp/documentation/desktop/external-browser-config](https://portswigger.net/burp/documentation/desktop/external-browser-config)

### リクエストの再送
1か所だけ変えて送り直す作業（書籍の「送り直し」（「診断実施」の章））には、Burp Suiteの「Repeater」を使います。

1. 「Proxy」タブの「HTTP history」で、送り直したいリクエストの行を右クリックし、「Send to Repeater」を選びます
2. 「Repeater」タブを開くと、左にそのリクエストが表示されています
3. 変えたい箇所だけを書き換えて、「Send」を選びます
4. 右にレスポンスが表示されます。書き換える前のレスポンスと見比べます

メソッドや本文を変えたいリクエストも、ゼロから組み立てるのではなく、画面の操作で一度送った同じ種類のリクエストを元にします。そうすれば、`Content-Type` などのヘッダーを書き足す手間がなく、「1か所だけ変える」原則も守れます。

### 証明書の扱い
付属のブラウザーを使う場合、証明書を入れる作業は不要です。そもそもOWASP Juice Shopは `http` で動いているので、本書の演習では証明書がなくても通信を見られます。証明書が必要になるのは、学習用に用意したブラウザーでHTTPSのサイトを見るときです。なぜ必要なのかは書籍の「導入と、証明書の扱い」（「学習環境と道具」の章）で述べました。

その場合は、必ず学習用ブラウザーにだけ入れてください。常用しているブラウザーに入れると、日常の通信がプロキシツールに記録される状態になるおそれがあります。

やむを得ず常用しているブラウザーに証明書を入れた場合は、学習を終えたらすぐに証明書を削除してください。OSの証明書ストアに入れた場合は、OSの側から削除します。プロキシの設定を元に戻すだけでは足りません。証明書が残っている限り、その証明書で署名された偽のサーバー証明書を、ブラウザーは警告を出さずに信頼してしまいます。

## 動作確認

1. 付属のブラウザーでやられアプリを開くと、「HTTP history」にリクエストが並ぶ
2. 「Intercept on」にすると、リクエストを途中で止め、書き換えてから「Forward」で送信できる。止めたままだと画面が進まないので、確かめたら「Intercept off」に戻す
3. HTTP historyのリクエストを「Send to Repeater」で送り、Repeaterから送り直せる（「リクエストの再送」）
4. 学習用に用意したブラウザーを使う場合は、HTTPSのページでも中身が読める

## つまずいたときの調べ方
よくあるつまずきを先に挙げておきます。

| 症状 | 原因 | 確かめ方と対処 |
|---|---|---|
| `port is already allocated` と出て起動しない | 3000番ポートをほかのソフトウェア（手元の開発サーバーなど）が使っている | そのソフトウェアを止める。止められなければ `-p 127.0.0.1:3001:3000` のように手元のポートを変える（以降のURLも `3001` になる） |
| `Cannot connect to the Docker daemon` などのエラーになる | Docker Desktopが起動していない | Docker Desktopを起動し、`docker version` に `Server:` が出るまで待つ |
| 止めたはずのコンテナーが残っている | ターミナルを閉じただけで、コンテナーが止まっていない | `docker ps` で確かめ、`docker stop` に続けて表示されたIDを指定して止める |
| Windowsで、Docker Desktopが仮想化についてのエラーを出す | BIOS/UEFIでハードウェア仮想化が無効になっている | タスクマネージャーの「パフォーマンス」→「CPU」で「仮想化」が有効か確かめる |
| ブラウザーの画面が読み込み中のまま進まない | Burp Suiteが「Intercept on」のままで、リクエストが止まっている | 「Forward」で送るか、「Intercept off」に戻す |
| HTTP historyに通信が出ない | スコープの絞り込みで隠れている。または `localhost` と `127.0.0.1` を取り違えている | スコープの設定（書籍の「対象収集」の章）を見直す。Burp Suiteのスコープでは、この2つは別のホストとして扱われる |

Table: よくあるつまずきと対処

ここにないエラーは、AIに聞くのが手早い方法です。環境構築のエラーは「動かせば正解が確定する」領域だからです（書籍の「学習環境と道具」の章の、AIの使い方を述べた節）。秘密情報が含まれていないか注意しつつ、エラーメッセージをそのまま貼って聞いてみましょう。

## 自動クローリングの試行
書籍の「自動クローリングで届く範囲」（「対象収集」の章）で示した、Security Crawl MazeをZAPでクロールする手順です。Security Crawl Mazeの起動、ZAPの導入、2種類のクローラーの実行、見つかった数の集計の順に進めます。

手順は、2026年10月時点の最新版であるZAP 2.17.0で確認しました。ZAPは、OSの言語設定に合わせて表示の言語を選びます。このページの項目名と図は、日本語のmacOSで起動したときの表示です。英語で表示されている場合は、図の中の位置を手がかりに読み替えてください。ZAPは版によって画面が変わることがあるので、うまくいかないときは公式ドキュメント[^zapdocs]を確認してください。

[^zapdocs]: [https://www.zaproxy.org/docs/desktop/](https://www.zaproxy.org/docs/desktop/)

### Security Crawl Mazeの起動
「やられアプリの起動」でDockerを用意してあれば、そのまま使えます。ターミナル（WindowsではPowerShell）で、次のコマンドを順に実行します。

```
git clone https://github.com/google/security-crawl-maze.git
cd security-crawl-maze
docker build -t crawlmaze .
docker run --rm -p 127.0.0.1:8081:8080 crawlmaze
```

3行目の `docker build` は、コンテナーイメージを手元で組み立てるコマンドです。OWASP Juice Shopと違って、Security Crawl Mazeは組み立て済みのイメージを配っていません。初回は数分かかります。

4行目では、公式の手順から2か所を変えています。待ち受けを `127.0.0.1` に絞り、自分のPCからしか接続できないようにしました。ポートも8081に変えています。8080はBurp SuiteとZAPが既定で使うポートだからです。

起動したら、ブラウザーで `http://127.0.0.1:8081/` を開きます。「Welcome to the Security Crawl Maze!」という見出しと、CSSやHTMLなど5つのカテゴリへのリンクが表示されれば成功です。

<img src="images/imageD_13.png" alt="Security Crawl Mazeのトップページ" width="80%">

*Security Crawl Mazeのトップページ*

続けて、答え合わせの一覧も見ておきます。ブラウザーで次のURLを開くと、HTMLのカテゴリで見つかるべきURLが並びます。

```
http://127.0.0.1:8081/fetch-expected-results?path=/html
```

`path=` の後ろを `/css` `/headers` `/javascript` `/misc` のいずれかに変えると、ほかのカテゴリの一覧になります。2026年10月時点では、5つを合わせて91件でした。そのうち1件（`string-known-extension.pdf`）だけは、末尾が `.found` ではなく `.pdf` です。

止めるときは、`docker run` を実行したターミナルでCtrlキーを押しながらCキーを押します。`--rm` を付けているので、コンテナーは止めると同時に削除されます。

### ZAPの入手とインストール
公式サイトのダウンロードページ[^zapdownload]を開き、OSに合ったインストーラーを入手します。

[^zapdownload]: [https://www.zaproxy.org/download/](https://www.zaproxy.org/download/)

| OS | ファイル | Java |
|---|---|---|
| macOS（Apple silicon） | `ZAP_2.17.0_aarch64.dmg` | 同梱 |
| macOS（Intel） | `ZAP_2.17.0.dmg` | 同梱 |
| Windows（64ビット） | `ZAP_2_17_0_windows.exe` | Java 17以上が別に必要 |

Table: ZAP 2.17.0のインストーラー

ZAPはJavaで動きます。macOS版にはJavaが含まれていますが、Windows版とLinux版では、Java 17以上を先に入れておく必要があります。Javaは、たとえばEclipse Temurin[^temurin]のインストーラーで入れられます。

[^temurin]: [https://adoptium.net/](https://adoptium.net/)

macOSでは、dmgファイルを開いて `ZAP.app` を「アプリケーション」フォルダーにドラッグします。Windowsでは、インストーラーを実行して、設定は既定のまま進めます。

あわせて、FirefoxかChromeが入っていることを確かめてください。後で使うクライアントスパイダーは、ZAPがこれらのブラウザーを裏で起動して画面を操作します。

### ZAPの初回起動
ZAPを起動します。Burp Suiteを起動している場合は、先に終了しておいてください。どちらも既定では8080番ポートで待ち受けようとするからです。

起動すると、「ZAPセッションの保持方法をどうしますか？」と聞かれます。セッションをファイルに保存するかどうかの確認です。ここでは「今はこのセッションを保存しない」を選び、「開始」を選びます。

ZAPがいま待ち受けているアドレスとポートは、画面のいちばん下の「メインプロキシ」の表示で確かめられます。Burp Suiteと同時に使っていて「ポート……で接続を待機できません」という警告が出たときは、メニューの「ツール」→「オプション…」を開きます。左のツリーで「ネットワーク」を開いて「ローカルサーバー/プロキシ」を選び、「メインプロキシ」の「ポート」を8090などに変えます。

<img src="images/imageD_14.png" alt="ポートの変更画面" width="50%">

*ポートの変更画面*

画面左上のツールバーには、ZAPの動作モードを選ぶ欄があります。「セーフモード」になっているとクロールが許されません。このページの手順は、既定の「標準モード」で進めます。実案件では、範囲を決めた対象だけに操作を許す「プロテクトモード」が推奨されています[^zapmodes]。

[^zapmodes]: [https://www.zaproxy.org/docs/desktop/start/features/modes/](https://www.zaproxy.org/docs/desktop/start/features/modes/)

### スパイダーの実行
1. メニューの「ツール」→「スパイダー...」を選びます。「スパイダー」のダイアログが開きます
2. 「スコープ」タブの「開始位置」に `http://127.0.0.1:8081/` と入力します
3. 「再帰」にチェックが入っていることを確かめ、「サブツリーのみをスパイダー」にもチェックを入れます。2つ目は、入力したURLの配下だけをたどる指定です
4. 「スキャン開始」を選びます

<img src="images/imageD_15.png" alt="手順2と3を終えた「スパイダー」のダイアログ" width="50%">

*手順2と3を終えた「スパイダー」のダイアログ*

画面下に「スパイダー」タブが現れ、見つかったURLが並んでいきます。「進行状況」の横の進み具合が100%になったら終わりです。

これが、書籍の「自動クローリングで届く範囲」（「対象収集」の章）の表の1行目にあたる、既定の設定のままの結果です。数え方は「見つかった数の集計」で示すので、ここで一度数えておいてください。

次に、たどる深さの上限を外して、もう一度走らせます。結果が混ざらないよう、メニューの「ファイル」→「新規セッション」でまっさらな状態に戻してから始めます。「現在のセッションは保存されていません。破棄して新しいセッションを開始しますか?」と聞かれたら「OK」を選びます。続けて起動時と同じセッションの確認が出るので、同じように「今はこのセッションを保存しない」を選んで「開始」を選びます。

1. 「ツール」→「スパイダー...」を選び、手順2と3を繰り返します
2. 「詳細オプションを表示」にチェックを入れると、「詳細オプション」タブが現れます
3. 「詳細オプション」タブの「クロールする最大階層 (0は無制限)」を `5` から `0` に変えます
4. 「スキャン開始」を選びます

<img src="images/imageD_16.png" alt="スパイダーの「詳細オプション」タブ" width="50%">

*スパイダーの「詳細オプション」タブ*

`0` は上限なしを意味します。既定の `5` のままでは、トップから5段より深いページをたどりません。今度は、末尾が `.found` のURLが結果に並ぶはずです。これが表の2行目です。

<img src="images/imageD_17.png" alt="深さの上限を外したスパイダーの結果" width="85%">

*深さの上限を外したスパイダーの結果*

### クライアントスパイダーの併用
深さの上限を外したスパイダーの結果に、クライアントスパイダーの結果を重ねます。今度はセッションを作り直さずに続けます。

1. メニューの「ツール」→「クライアントスパイダー」を選びます。「クライアントスパイダー」のダイアログが開きます
2. 「スコープ」タブの「開始位置」に `http://127.0.0.1:8081/` と入力します
3. 「ブラウザー」が「ヘッドレスFirefox」になっていることを確かめます。Firefoxが入っていなければ「ヘッドレスChrome」を選びます
4. 「詳細オプションの表示」にチェックを入れ、現れた「オプション」タブの「最大クロール深度 (0は無制限)」を `5` から `0` に変えます
5. 「スキャン開始」を選びます

<img src="images/imageD_18.png" alt="クライアントスパイダーの「オプション」タブ" width="50%">

*クライアントスパイダーの「オプション」タブ*

画面下に「クライアントスパイダー」タブが現れます。終わるまでに数分かかります。進み具合が100%になったら、「タスク」タブを開いてみてください。「アクション」の列に、リンクをたどる操作（追従）のほかに、ボタンを押す操作（クリック）やフォームの送信（送信）が並んでいます。これが表の3行目です。

<img src="images/imageD_19.png" alt="クライアントスパイダーの「タスク」タブ" width="85%">

*クライアントスパイダーの「タスク」タブ*

クライアントスパイダーは、画面に見えている要素を実際に押します。書籍の「自動クローリングで届く範囲」（「対象収集」の章）で述べたとおり、`DELETE` を送るボタンも押します。Security Crawl Maze以外の対象に向けるときは、壊れても戻せる環境であることを先に確かめてください。

### 見つかった数の集計
ZAPが記録したURLをファイルに書き出して、`.found` の数を数えます。

1. メニューの「エクスポート」→「すべてのURLを保存...」を選びます
2. 「ファイル名」にファイル名（たとえば `urls.txt`）を入れ、保存先を選んで「保存」を選びます

書き出したファイルには、ZAPが記録したURLが1行に1つずつ並んでいます。末尾が `.found` の行を数えます。macOSではターミナルで、WindowsではPowerShellで、保存したフォルダーに移動してから次のように実行します。

```
# macOS
grep -c '\.found' urls.txt

# Windows（PowerShell）
(Select-String -Path urls.txt -Pattern '\.found').Count
```

表示された数を、書籍の「自動クローリングで届く範囲」（「対象収集」の章）の表と比べてください。表の数は、答え合わせの一覧と突き合わせて数えたものです。`.pdf` の1件を拾えている場合、`grep` で数えた数は表より1つ少なくなります。そのほかにも、版や設定によって多少前後します。大きく違う場合は、深さの上限や「サブツリーのみをスパイダー」の設定を見直します。

どのURLが見つからなかったのかを知りたいときは、書き出したファイルと、答え合わせの一覧（`/fetch-expected-results`）を突き合わせます。この突き合わせは、AIに小さなスクリプトを書かせると手早く済みます。スクリプトが出した結果は、何件かを自分の目で一覧と照らして確かめてください（書籍の「AIの回答の検証」。同人誌版では「「AIに聞けば済む」という誤解」の章）。

## クローリング検証用アプリの起動
書籍の「crawl-labでの判断の練習」（「対象精査」の章）で使う、本書のために作った小さなアプリ（crawl-lab）の起動手順です。どのリクエストを診断対象に残すかで迷いやすい事例を、1つのアプリに集めてあります。

「やられアプリの起動」でDockerを用意してあれば、そのまま使えます。ターミナル（WindowsではPowerShell）で、次のコマンドを順に実行します。

```
git clone https://github.com/nilfigo/vulnapp.git
cd vulnapp/crawl-lab
docker compose up -d --build
```

3行目で、コンテナーイメージの組み立てと起動をまとめて行います。初回は、もとになるPHPのイメージを取得するので時間がかかります。待ち受けは `127.0.0.1` の8082番ポートに絞ってあります。8080と8081は、Burp Suite・ZAPとSecurity Crawl Mazeが使うので避けました。

起動したら、Burp Suiteの付属のブラウザーで `http://127.0.0.1:8082/` を開きます（「プロキシツールの導入」）。書籍の「スコープの設定」（「対象収集」の章）でスコープを `localhost:3000` に絞っている場合は、`127.0.0.1:8082` もスコープに加えます。Burp Suiteのスコープでは、`localhost` と `127.0.0.1` は別のホストとして扱われます。「クローリング検証ラボ」という見出しのトップページが表示されれば成功です。

学習用のアカウントは次の3つです。

| 利用者名 | パスワード | 権限 |
|---|---|---|
| `alice` | `alice-pass` | 一般 |
| `bob` | `bob-pass` | 一般 |
| `admin` | `admin-pass` | 管理者 |

Table: crawl-labの学習用アカウント

止めるときは、`vulnapp/crawl-lab` のフォルダーで次のコマンドを実行します。

```
docker compose down
```

ログインの状態や、記事の削除・プロフィールの変更は、コンテナーの中にだけ保存されます。`docker compose down` でコンテナーを消すと、すべて初期状態に戻ります。

crawl-labには、学習のために不備を1つ入れてあります。自分のPCの中だけで動かし、ほかの人がつながる場所には置かないでください。

### 巡回したときの画面
書籍の「crawl-labでの判断の練習」で取り上げている迷いどころの画面です。

トップページの「検索」の下に、「人気の検索（価格順）」と「今週の検索（価格順）」があります。それぞれ `/search.php?q=juice&sort=price` と `/search.php?sort=price&q=juice` へのリンクです。

![crawl-labのトップページ](images/imageD_22.png)

未ログインで巡回したあとのHTTP historyを見ると、この2つは別々の行に並びます。下の図で選択している2行です。どちらもLength（応答の長さ）が同じ1410で、同じ内容が返っていることも読み取れます。

![未ログインで巡回したあとのHTTP history](images/imageD_23.png)

`/docs.php?type=admin` へのリンクは、管理者でログインしたときにしか表示されません。`admin` でログインして「資料」を開くと、一覧に「管理者資料」が加わります。

![adminでログインしたときの資料のページ](images/imageD_24.png)

## エンコードの実験用ページ
書籍の「実験：index.phpでの確認」（「脆弱性の型の見方」の章）の実験で使うページ（`index.php`）の取得と起動の手順です。ページは、「クローリング検証用アプリの起動」と同じリポジトリの`encode-lab`フォルダーに入れてあります。「クローリング検証用アプリの起動」でリポジトリを取得していれば、2行目から実行します。

```
git clone https://github.com/nilfigo/vulnapp.git
cd vulnapp/encode-lab
docker run --rm -p 127.0.0.1:8000:8000 -v "$PWD":/app -w /app \
  php:8.3-cli php -S 0.0.0.0:8000
```

3行目と4行目は、行末のバックスラッシュでつないだ1つのコマンドです。WindowsのPowerShellでは、行末の記号をバッククォートに替えるか、2行を1行にまとめて入力します。

コンテナーの中では`0.0.0.0`で待ち受けますが、`-p 127.0.0.1:8000:8000`の指定により、手元のPCからしか接続できません。PHPが入っていれば、`docker run`の代わりに`php -S 127.0.0.1:8000`でも起動できます。止めるときは、起動したターミナルでCtrlキーを押しながらCキーを押します。

意図的にXSSを持たせたページです。必ず`127.0.0.1`で待ち受け、ほかの人がつながる場所には置かないでください。

### 実験の手順
書籍の「エンコードの有無による違い」（「脆弱性の型の見方」の章）で結果を示している、3つの実験の手順です。起動すると、`http://127.0.0.1:8000/`で開けます。

前段にApacheやnginx、CDN、WAFなどは置かないでください。生の`<`や`>`を含むリクエストが、PHPに届く前に拒否されたり正規化されたりするからです。

#### 実験1：ブラウザーのアドレス欄からの送信
アドレス欄に次のURLを入力して送信します。

```
http://127.0.0.1:8000/?q=<script>alert(1)</script>
```

プロキシの履歴で、実際に送られたリクエストを確認します。

```
GET /?q=%3Cscript%3Ealert(1)%3C/script%3E HTTP/1.1
Host: 127.0.0.1:8000
```

打ち込んだものと違います。`<` は `%3C` に、`>` は `%3E` になりました。一方、`(` `)` `/` `1` はそのままです。

画面には、次のように表示されます。

```
REQUEST_URI   /?q=%3Cscript%3Ealert(1)%3C/script%3E
QUERY_STRING  q=%3Cscript%3Ealert(1)%3C/script%3E
Raw q         %3Cscript%3Ealert(1)%3C/script%3E
$_GET['q']    <script>alert(1)</script>
```

最後の`$_GET['q']`だけがデコードされています。HTMLへ出力しているのはデコード前の値のほうなので、画面には文字がそのまま並ぶだけで、XSSは成立しません。

#### 実験2：プロキシからの生のペイロードの送信
次に、同じ場所へエンコードせずに送ります。Repeaterから送ってもHTMLは描画されないので、ダイアログを見るには、ブラウザーの通信を途中で止めて書き換えます。

1. Burp Suiteの付属のブラウザーで `http://127.0.0.1:8000/?q=test` を開いておきます
2. 「Proxy」タブの「Intercept」を「Intercept on」にします
3. ブラウザーでページを再読み込みすると、リクエストがBurp Suiteで止まります
4. リクエストラインの `/?q=test` を `/?q=<script>alert(1)</script>` に書き換え、「Forward」を選びます
5. 「Intercept off」に戻します

ダイアログが出れば、XSSが成立しています。画面の4つの値は、どれもエンコードされていない形になります。

```
REQUEST_URI   /?q=<script>alert(1)</script>
QUERY_STRING  q=<script>alert(1)</script>
Raw q         <script>alert(1)</script>
$_GET['q']    <script>alert(1)</script>
```

ダイアログが出ないときは、`Raw q`を見てください。`%3C`になっていれば、プロキシツールが自動でエンコードしています。実際に送った文字列は、送信後の履歴で必ず確認します。

#### 実験3：デコードの回数の測定
同じページで、デコードが何回行われるかも測れます。`%3C`をもう一度エンコードした`%253C`を使います。一度デコードされれば`%3C`、2度デコードされれば`<`になります。プロキシから、こう送ってみてください。

```
GET /?q=%253Cscript%253E HTTP/1.1
Host: 127.0.0.1:8000
```

画面はこうなります。

```
REQUEST_URI   /?q=%253Cscript%253E
$_GET['q']    %3Cscript%3E
```

`$_GET['q']`に`%3C`が残っています。PHPがデコードしたのは1回だけだと分かります。

## 管理表の作り方
書籍の「スプレッドシートへの履歴の書き出し」（「対象収集」の章）の管理表を、スプレッドシートで作る手順です。列の意味と、なぜ1行に1つの入力を書くのかは、書籍の本文で説明しています。操作はGoogleスプレッドシートのものです。

B列からH列に、リクエストIDから値までの7列を並べます。名前はG列です。その右は、I列が診断実施、J列が診断項目、K列が判定です。データは10行目から始めます。

### 選択肢のプルダウン
「種別」と「深刻度・判定」の列に設定します。列を選んで「データ」メニューの「データの入力規則」を開き、条件に「プルダウン」を選んで選択肢を並べます。設定したセルでは、右端の▼を押すと選択肢が開きます。

![種別のプルダウン](images/imageD_20.png)

### 集計欄の数式
表の上には集計欄を置き、次の4つの数を出します。

- 総パラメーター・ヘッダー数：管理表の行数
- 診断実施数：「診断実施」にチェックが入った行数
- 進捗率：診断実施数を総数で割った値
- 脆弱性検出数：判定に「緊急」「高」「中」「低」のどれかが入った行数

総パラメーター・ヘッダー数、診断実施数、脆弱性検出数の数式は、上から次のとおりです。進捗率は、2つ目の数式のセルを1つ目のセルで割って出します。

```
=COUNTA(G10:G100)
=COUNTIF(I10:I100, TRUE)
=COUNTIFS(K10:K100, "<>問題なし (Info)", K10:K100, "<>未判定",
          K10:K100, "<>該当なし", K10:K100, "<>")
```

脆弱性検出数は、判定が「問題なし」「未判定」「該当なし」でも空欄でもない行を数えています。判定の選択肢の表記を変えたときは、この数式の文字列も合わせて直します。

管理表の右側は次の図のようになります。検査を終えた行には「診断実施」にチェックが入り、判定とメモが埋まっていきます。チェックの数が増えるにつれて、上の進捗率が伸びます。

![管理表の右側](images/imageD_21.png)

図では、バスケットの表示・数量変更・削除の3行が認可の不備で「中」、検索結果画面の行がクロスサイトスクリプティングで「高」です。

### 履歴の書き出しと読み込み
Burp Suiteの履歴から管理表の左の7列にあたるCSVファイルを作り、スプレッドシートに読み込みます。CSVへの変換には、次の「履歴を管理表の形に書き出すスクリプト」を使います。

1. Burp Suiteの「HTTP history」で、フィルターを「Show only in-scope items」にします。
2. 表示された行をすべて選び、右クリックの「Save items」で書き出します。操作は書籍の「ツールから取り出すもの」（「診断実施」の章）と同じです。ここではファイル名を `history.xml` とします。
3. 書き出したファイルを置いたフォルダーで、`python3 burp2sheet.py history.xml` を実行します。`sheet.csv` ができます。見出しの行はなく、1行目からデータが入っています。
4. 管理表のB10のセル（データを置く範囲の左上）を選びます。Googleスプレッドシートなら、「ファイル」メニューの「インポート」で `sheet.csv` を選び、「選択したセルでデータを置換する」を選んで読み込みます。B列からH列にだけ値が入り、右側の列と集計欄はそのまま残ります。
5. 画面名の列を手で埋めます。履歴からは、どの画面で操作したときのリクエストかまでは分からないためです。

スクリプトが中身まで分けるのは、JSONとフォームのボディだけです。ファイルのアップロードのような形式は、種別が「フォーム」で名前が「（履歴で確認）」の1行になります。その行は、履歴に戻って中身を読みます。

## 履歴を管理表の形に書き出すスクリプト
書籍の「スプレッドシートへの履歴の書き出し」（「対象収集」の章）で使う、Burp Suiteの「Save items」で書き出したファイルを、管理表の左の7列にあたるCSVファイルに変えるスクリプトです。Pythonの標準ライブラリだけで動きます。

Python 3が入っていなければ、公式サイト[^python]から入れてください。Windowsでは、以下のコマンドの `python3` を `python` に読み替えます。

次の内容を、`burp2sheet.py` という名前で保存します。

```
import base64, csv, json, re, sys
import xml.etree.ElementTree as ET
from urllib.parse import parse_qsl, urlsplit

ID = re.compile(r"^(\d+|[0-9a-f-]{32,36})$", re.I)

def flat(v, name=""):
    if isinstance(v, dict):
        for k, x in v.items():
            yield from flat(x, f"{name}.{k}" if name else k)
    elif isinstance(v, list):
        for i, x in enumerate(v):
            yield from flat(x, f"{name}[{i}]")
    else:
        yield name, v

rows, no = [], 0
for no, it in enumerate(ET.parse(sys.argv[1]).iter("item"), 1):
    method = it.findtext("method")
    url = urlsplit(it.findtext("url"))
    raw = it.find("request")
    data = raw.text or ""
    if raw.get("base64") == "true":
        data = base64.b64decode(data).decode("utf-8", "replace")
    data = data.replace("\r\n", "\n")
    head, _, body = data.partition("\n\n")
    lines = head.split("\n")[1:]
    headers = [l.split(":", 1) for l in lines if ":" in l]
    headers = [(n.strip(), v.strip()) for n, v in headers]
    hd = {n.lower(): v for n, v in headers}
    ctype = hd.get("content-type", "")
    segs = url.path.split("/")
    shape = "/".join("{id}" if ID.match(s) else s for s in segs)
    ps = [("パス", segs[i - 1] + "の後ろ", s)
          for i, s in enumerate(segs) if ID.match(s)]
    ps += [("クエリ", n, v) for n, v in parse_qsl(url.query)]
    if body and "json" in ctype:
        ps += [("JSONボディ", n, v)
               for n, v in flat(json.loads(body))]
    elif body and "urlencoded" in ctype:
        ps += [("フォーム", n, v) for n, v in parse_qsl(body)]
    elif body:
        ps.append(("フォーム", "（履歴で確認）", ctype))
    for n, v in headers:
        if n.lower() == "cookie":
            ps += [("Cookie", *c.strip().split("=", 1))
                   for c in v.split(";") if "=" in c]
        else:
            ps.append(("ヘッダー", n, v))
    target = f"{url.scheme}://{url.netloc}{shape}"
    rows += [[f"REQ-{no:03}", "", method, target, *p] for p in ps]

with open("sheet.csv", "w", newline="", encoding="utf-8-sig") as f:
    csv.writer(f).writerows(rows)
print(no, len(rows))
```

実行するときは、書き出したファイル（ここでは `history.xml`）を引数に渡します。

```
python3 burp2sheet.py history.xml
```

実行したフォルダーに `sheet.csv` ができます。列はリクエストID・画面名・メソッド・URL・種別・名前・値の順で、画面名は空のままです。見出しの行は付けていないので、管理表のデータを置く範囲の左上のセルを選んで読み込みます。最後に表示される2つの数は、リクエストの件数と、書き出した行数です。CSVはBOM付きのUTF-8で保存するので、Excelで開いても日本語が化けません。

1件のリクエストからは、パス・クエリ・ボディ・Cookie・その他のヘッダーの順に行を出します。`Cookie` ヘッダーは、値を1つずつ分けて種別「Cookie」の行にします。

書き出すときの「Base64-encode requests and responses」は、チェックを入れても外しても読み込めます。

[^python]: [https://www.python.org/](https://www.python.org/)

## ヒアリングフォームの設問
書籍の「事前ヒアリングと合意」（「診断準備」の章）で述べた、診断の条件を依頼者に書いてもらうためのフォームの設問です。6つのセクションに27問を並べました。「形式」の列はGoogleフォームでの設問の種類ですが、ほかのフォームの仕組みでもそのまま使えます。

フォームの冒頭には、次の説明を置きます。

> 脆弱性診断の条件を確認するためのフォームです。ここでいただいた回答をもとに、打ち合わせで内容を確かめ、診断の条件を確定させます。わからない項目は「わからない」を選ぶか、空欄のままで構いません。
>
> パスワードなどの秘密の情報は、このフォームには書かないでください。別の方法でお知らせください。

### セクション1：ご依頼者と連絡体制

| 設問 | 形式 | 必須 | 選択肢・補足 |
|---|---|---|---|
| 会社名・部署名 | 記述式 | ○ | |
| ご担当者名 | 記述式 | ○ | |
| 連絡先メールアドレス | 記述式 | ○ | メールアドレスの形式かを確かめる設定にする |
| 診断中の緊急連絡先 | 段落 | ○ | 電話番号と、つながる時間帯 |
| 監視チーム（SOCなど）への事前通知 | ラジオボタン | ○ | ご依頼者から通知する／診断者から直接通知してほしい／監視チームはいない／わからない |

Table: セクション1の設問

### セクション2：対象の範囲

| 設問 | 形式 | 必須 | 選択肢・補足 |
|---|---|---|---|
| 対象システムの名称と概要 | 段落 | ○ | |
| 対象のURL・ドメイン | 段落 | ○ | 1行に1つずつ |
| 対象とする画面・機能・API | 段落 |  | 一覧がある場合はその旨 |
| 対象から外す機能 | 段落 |  | 外す理由もあわせて |
| 対象システムが呼び出している外部のサービス | 段落 |  | 決済代行、外部の認証基盤、メール配信など。原則として対象外 |

Table: セクション2の設問

### セクション3：環境

| 設問 | 形式 | 必須 | 選択肢・補足 |
|---|---|---|---|
| 診断を行う環境 | ラジオボタン | ○ | 本番環境／検証環境（ステージング）／開発環境／その他 |
| 環境に入っているデータ | ラジオボタン | ○ | 実際の利用者のデータ／テスト用のデータのみ／両方が混在している／わからない |
| 診断でデータが書き換わったり消えたりした場合に、元に戻せるか | ラジオボタン | ○ | 戻せる（バックアップから復元できる）／一部だけ戻せる／戻せない／わからない |
| 診断者に提供できる資料 | チェックボックス |  | 画面一覧・画面遷移図／APIの仕様書／設計資料／ソースコード／提供できる資料はない |

Table: セクション3の設問

### セクション4：テストアカウント
このセクションの冒頭にも、パスワードを書かないよう案内を置きます。

| 設問 | 形式 | 必須 | 選択肢・補足 |
|---|---|---|---|
| 用意できるアカウントの権限 | チェックボックス | ○ | 一般の利用者／管理者／その他 |
| 権限ごとのアカウント数 | 段落 |  | 同じ権限のアカウントを2つ以上お願いする（書籍の「診断準備」の章） |
| 診断で使ってよい入力値 | 段落 |  | 試験用のカード番号、受信できるメールアドレスや電話番号など（書籍の「フォームに入力する値の早見表」。版によって、付録か「対象収集」の章にあります） |

Table: セクション4の設問

### セクション5：実施の条件と制約

| 設問 | 形式 | 必須 | 選択肢・補足 |
|---|---|---|---|
| WAF（Webアプリケーションファイアウォール） | ラジオボタン | ○ | 使っていない／使っている。診断元のIPアドレスを除外できる／使っている。除外できない／わからない |
| 診断を実施できる期間（開始日） | 日付 | ○ | |
| 診断を実施できる期間（終了日） | 日付 | ○ | |
| 作業できる時間帯 | ラジオボタン | ○ | 平日の日中のみ／24時間いつでも／その他 |
| 診断を避けてほしい日 | 段落 |  | リリース日、繁忙日、メンテナンスの予定など |
| 避けてほしい操作 | チェックボックス |  | データの削除／実際の利用者へのメール送信／決済の確定／外部サービスとの連携／短時間に大量のリクエストを送ること／その他 |
| リクエストの送信量の上限 | 記述式 |  | 「1秒あたり5リクエストまで」のような目安 |
| 診断元のIPアドレスを事前に知らせる必要があるか | ラジオボタン |  | 必要／不要／わからない |

Table: セクション5の設問

### セクション6：報告とその他

| 設問 | 形式 | 必須 | 選択肢・補足 |
|---|---|---|---|
| 報告書の提出先と、希望する形式 | 段落 | | |
| そのほか、気になっていること | 段落 | | |

Table: セクション6の設問

### 回答をまとめるシート
Googleフォームの回答は、スプレッドシートに1件1行で記録されます。そのシートとは別に、1件の回答を設問ごとに縦に並べるシートを作り、次の列を置きます。

| 列 | 中身 |
|---|---|
| セクション | 設問が属するセクション |
| 設問 | 設問の文 |
| 回答 | 回答シートから取り出した、その設問への回答 |
| 確認状況 | 未確認／確認済み／要再確認 |
| ヒアリングで確かめたこと | 打ち合わせで確かめた内容や、回答からの変更点 |

Table: 回答をまとめるシートの列

回答の列は、回答シートの値を関数で参照すると手早く作れます。たとえば、回答シートの名前が `フォームの回答 1` なら、`=INDEX('フォームの回答 1'!A:ZZ, 2, 3)` で、2行目の回答の3列目（2問目への回答）を取り出せます。回答シートは1列目に回答の日時が入り、2列目から設問の順に並びます。回答シートの名前は、Googleアカウントの言語設定によって `フォームの回答 1` や `Form Responses 1` のように変わります。

## 診断項目表のスプレッドシート
脆弱性診断で確かめる項目の一覧を、Googleスプレッドシートで公開しています。ログインしなくても閲覧できます。

[診断項目表（Webアプリケーション脆弱性診断ガイドライン第1.2版とWSTG v4.2）](https://docs.google.com/spreadsheets/d/1oR8KoLi8MCch0YB2mA7ij55XcYTX2FgGEGMnlC0sbeY/edit)

シートは3つあります。

| シート | 中身 |
|---|---|
| 診断項目表 | 「Webアプリケーション脆弱性診断ガイドライン」第1.2版の102項目を49行にまとめ、WSTG v4.2の項目IDと本書の型を添えた一覧。ガイドラインの番号の順 |
| ガイドラインにない項目 | ガイドラインには対応する項目がなく、WSTGなどにある65項目。本書の型の順 |
| 説明 | 列の読み方、出典、利用条件 |

Table: 診断項目表のシート

版によっては、書籍の「診断実施」の章に、「診断項目表」のシートの先頭の部分を図で載せています。「本書の型」は、書籍の「脆弱性の型の見方」の章で説明している分け方です。

スプレッドシートは閲覧専用です。使うときは、Googleアカウントでログインし、「ファイル」→「コピーを作成」で自分のGoogleドライブに複製してください。複製した表には、結果や担当者の列を足すなど、自由に手を加えられます。「ファイル」→「ダウンロード」で、Excel形式でも保存できます。

診断項目表のひな形として、誰でも自由に使ってかまいません。ただし、原典そのものの利用条件は、それぞれの原典で確かめてください。

- [Webアプリケーション脆弱性診断ガイドライン](https://github.com/WebAppPentestGuidelines/WebAppPentestGuidelines)第1.2版（脆弱性診断士スキルマッププロジェクト）
- [OWASP Web Security Testing Guide v4.2](https://wstg.owasp.org/v4.2/)

ガイドラインから引いたのは、番号と、分類や脆弱性の名前だけです。「確かめること」の列は、本書の言葉で書いています。詳しい手順と判断基準は、原典を見てください。

## WSTG v4.2の項目と本書の型
OWASP Web Security Testing Guide（WSTG）v4.2の検査項目を、分類ごとにすべて並べます。「本書の型」の列は、書籍の「型で読むWSTGの分類」（「脆弱性の型の見方」の章）の見方で当てはめたものです。「型の外」には、その項目を確かめるのに借りる知識の種類を、カッコで添えています。

IDに＊を付けた52項目は、書籍の「診断準備」の章と「脆弱性の型の見方」の章で挙げた項目と、その周辺の項目です。

原典は[WSTG v4.2の目次](https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/)から、分類、項目の順にたどれます。項目名は原典の英語のまま載せています。WSTG-INPV-13は、原典で2つの項目に同じ番号が付いているので、2行に分けています。IDと項目名の出典は、OWASPのWSTG（[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)）です。「本書の型」の列は、本書で加えました。

### INFO：情報収集

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-INFO-01＊ | Conduct Search Engine Discovery Reconnaissance for Information Leakage | 型の外（対象を知る作業） |
| WSTG-INFO-02＊ | Fingerprint Web Server | 型の外（対象を知る作業） |
| WSTG-INFO-03 | Review Webserver Metafiles for Information Leakage | 型の外（対象を知る作業） |
| WSTG-INFO-04 | Enumerate Applications on Webserver | 型の外（対象を知る作業） |
| WSTG-INFO-05 | Review Webpage Content for Information Leakage | 型の外（対象を知る作業） |
| WSTG-INFO-06＊ | Identify Application Entry Points | 型の外（対象を知る作業） |
| WSTG-INFO-07＊ | Map Execution Paths Through Application | 型の外（対象を知る作業） |
| WSTG-INFO-08 | Fingerprint Web Application Framework | 型の外（対象を知る作業） |
| WSTG-INFO-09 | Fingerprint Web Application | 型の外（対象を知る作業） |
| WSTG-INFO-10 | Map Application Architecture | 型の外（対象を知る作業） |

### CONF：設定と配備の管理

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-CONF-01 | Test Network Infrastructure Configuration | 型の外（設定） |
| WSTG-CONF-02 | Test Application Platform Configuration | 型の外（設定） |
| WSTG-CONF-03 | Test File Extensions Handling for Sensitive Information | 型の外（設定） |
| WSTG-CONF-04＊ | Review Old Backup and Unreferenced Files for Sensitive Information | 型の外（設定） |
| WSTG-CONF-05＊ | Enumerate Infrastructure and Application Admin Interfaces | 型の外（設定） |
| WSTG-CONF-06＊ | Test HTTP Methods | 型の外（設定） |
| WSTG-CONF-07＊ | Test HTTP Strict Transport Security | 型の外（設定） |
| WSTG-CONF-08 | Test RIA Cross Domain Policy | 型の外（設定） |
| WSTG-CONF-09 | Test File Permission | 型の外（設定） |
| WSTG-CONF-10 | Test for Subdomain Takeover | 型の外（設定） |
| WSTG-CONF-11 | Test Cloud Storage | 型の外（設定） |

### IDNT：ID管理

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-IDNT-01＊ | Test Role Definitions | 型の外（認可を診る前の準備） |
| WSTG-IDNT-02＊ | Test User Registration Process | 入力の過信 |
| WSTG-IDNT-03 | Test Account Provisioning Process | 入力の過信 |
| WSTG-IDNT-04＊ | Testing for Account Enumeration and Guessable User Account | 入力の過信 |
| WSTG-IDNT-05 | Testing for Weak or Unenforced Username Policy | 入力の過信 |

### ATHN：認証

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-ATHN-01 | Testing for Credentials Transported over an Encrypted Channel | 型の外（方式と設定の強さ） |
| WSTG-ATHN-02 | Testing for Default Credentials | 型の外（仕組みの強さ） |
| WSTG-ATHN-03＊ | Testing for Weak Lock Out Mechanism | 入力の過信 |
| WSTG-ATHN-04＊ | Testing for Bypassing Authentication Schema | 入力の過信 |
| WSTG-ATHN-05 | Testing for Vulnerable Remember Password | 型の外（仕組みの強さ） |
| WSTG-ATHN-06 | Testing for Browser Cache Weaknesses | 型の外（情報の漏れ） |
| WSTG-ATHN-07＊ | Testing for Weak Password Policy | 型の外（仕組みの強さ） |
| WSTG-ATHN-08＊ | Testing for Weak Security Question Answer | 型の外（仕組みの強さ） |
| WSTG-ATHN-09＊ | Testing for Weak Password Change or Reset Functionalities | 入力の過信 |
| WSTG-ATHN-10 | Testing for Weaker Authentication in Alternative Channel | 入力の過信 |

### ATHZ：認可

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-ATHZ-01＊ | Testing Directory Traversal File Include | 変換の見落とし |
| WSTG-ATHZ-02＊ | Testing for Bypassing Authorization Schema | 入力の過信 |
| WSTG-ATHZ-03＊ | Testing for Privilege Escalation | 入力の過信 |
| WSTG-ATHZ-04＊ | Testing for Insecure Direct Object References | 入力の過信 |

### SESS：セッション管理

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-SESS-01 | Testing for Session Management Schema | 入力の過信 |
| WSTG-SESS-02＊ | Testing for Cookies Attributes | 入力の過信 |
| WSTG-SESS-03＊ | Testing for Session Fixation | 入力の過信 |
| WSTG-SESS-04 | Testing for Exposed Session Variables | 型の外（情報の漏れ） |
| WSTG-SESS-05＊ | Testing for Cross Site Request Forgery | 入力の過信 |
| WSTG-SESS-06＊ | Testing for Logout Functionality | 入力の過信 |
| WSTG-SESS-07＊ | Testing Session Timeout | 入力の過信 |
| WSTG-SESS-08 | Testing for Session Puzzling | 入力の過信 |
| WSTG-SESS-09 | Testing for Session Hijacking | 入力の過信 |

### INPV：入力値の検証

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-INPV-01＊ | Testing for Reflected Cross Site Scripting | 出力先の誤り |
| WSTG-INPV-02＊ | Testing for Stored Cross Site Scripting | 出力先の誤り |
| WSTG-INPV-03＊ | Testing for HTTP Verb Tampering | 入力の過信 |
| WSTG-INPV-04＊ | Testing for HTTP Parameter Pollution | 変換の見落とし |
| WSTG-INPV-05＊ | Testing for SQL Injection | 出力先の誤り |
| WSTG-INPV-06＊ | Testing for LDAP Injection | 出力先の誤り |
| WSTG-INPV-07 | Testing for XML Injection | 出力先の誤り |
| WSTG-INPV-08 | Testing for SSI Injection | 出力先の誤り |
| WSTG-INPV-09＊ | Testing for XPath Injection | 出力先の誤り |
| WSTG-INPV-10 | Testing for IMAP SMTP Injection | 出力先の誤り |
| WSTG-INPV-11 | Testing for Code Injection | 出力先の誤り |
| WSTG-INPV-12＊ | Testing for Command Injection | 出力先の誤り |
| WSTG-INPV-13 | Testing for Buffer Overflow | 型の外（仕組みの強さ） |
| WSTG-INPV-13 | Testing for Format String Injection | 出力先の誤り |
| WSTG-INPV-14 | Testing for Incubated Vulnerability | 出力先の誤り |
| WSTG-INPV-15 | Testing for HTTP Splitting Smuggling | 出力先の誤り |
| WSTG-INPV-16 | Testing for HTTP Incoming Requests | 型の外（対象を知る作業） |
| WSTG-INPV-17 | Testing for Host Header Injection | 入力の過信 |
| WSTG-INPV-18＊ | Testing for Server-side Template Injection | 出力先の誤り |
| WSTG-INPV-19＊ | Testing for Server-Side Request Forgery | 送信先の過信 |

### ERRH：エラー処理

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-ERRH-01＊ | Testing for Improper Error Handling | 型の外（情報の漏れ） |
| WSTG-ERRH-02＊ | Testing for Stack Traces | 型の外（情報の漏れ） |

### CRYP：弱い暗号

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-CRYP-01＊ | Testing for Weak Transport Layer Security | 型の外（方式と設定の強さ） |
| WSTG-CRYP-02＊ | Testing for Padding Oracle | 型の外（方式と設定の強さ） |
| WSTG-CRYP-03＊ | Testing for Sensitive Information Sent via Unencrypted Channels | 型の外（方式と設定の強さ） |
| WSTG-CRYP-04＊ | Testing for Weak Encryption | 型の外（方式と設定の強さ） |

### BUSL：業務ロジック

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-BUSL-01＊ | Test Business Logic Data Validation | 入力の過信 |
| WSTG-BUSL-02＊ | Test Ability to Forge Requests | 入力の過信 |
| WSTG-BUSL-03 | Test Integrity Checks | 入力の過信 |
| WSTG-BUSL-04 | Test for Process Timing | 入力の過信 |
| WSTG-BUSL-05 | Test Number of Times a Function Can Be Used Limits | 入力の過信 |
| WSTG-BUSL-06＊ | Testing for the Circumvention of Work Flows | 入力の過信 |
| WSTG-BUSL-07 | Test Defenses Against Application Misuse | 入力の過信 |
| WSTG-BUSL-08＊ | Test Upload of Unexpected File Types | 入力の過信 |
| WSTG-BUSL-09 | Test Upload of Malicious Files | 入力の過信、出力先の誤り |

### CLNT：クライアント側

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-CLNT-01＊ | Testing for DOM-Based Cross Site Scripting | 出力先の誤り |
| WSTG-CLNT-02 | Testing for JavaScript Execution | 出力先の誤り |
| WSTG-CLNT-03 | Testing for HTML Injection | 出力先の誤り |
| WSTG-CLNT-04＊ | Testing for Client-side URL Redirect | 送信先の過信 |
| WSTG-CLNT-05 | Testing for CSS Injection | 出力先の誤り |
| WSTG-CLNT-06 | Testing for Client-side Resource Manipulation | 出力先の誤り |
| WSTG-CLNT-07＊ | Testing Cross Origin Resource Sharing | 入力の過信 |
| WSTG-CLNT-08 | Testing for Cross Site Flashing | 出力先の誤り |
| WSTG-CLNT-09＊ | Testing for Clickjacking | 型の外（ブラウザーの防御） |
| WSTG-CLNT-10 | Testing WebSockets | 入力の過信 |
| WSTG-CLNT-11＊ | Testing Web Messaging | 入力の過信、送信先の過信 |
| WSTG-CLNT-12＊ | Testing Browser Storage | 型の外（ブラウザーの防御） |
| WSTG-CLNT-13 | Testing for Cross Site Script Inclusion | 入力の過信 |

### APIT：API

| ID | 項目名 | 本書の型 |
|---|---|---|
| WSTG-APIT-01＊ | Testing GraphQL | 入口の違い（型は同じ） |
