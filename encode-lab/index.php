<?php
/**
 * XSS / Percent-Encoding Demonstration
 *
 * 教材専用の意図的に脆弱なアプリケーションです。
 * localhost以外には公開しないでください。
 */

header('Content-Type: text/html; charset=UTF-8');

/*
 * QUERY_STRINGから、URLデコードせずに
 * qパラメーターの値を取り出す。
 */
function getRawQueryParameter(string $name): string
{
    $queryString = $_SERVER['QUERY_STRING'] ?? '';

    foreach (explode('&', $queryString) as $parameter) {
        $parts = explode('=', $parameter, 2);

        $key   = $parts[0] ?? '';
        $value = $parts[1] ?? '';

        if ($key === $name) {
            return $value;
        }
    }

    return '';
}

$rawQueryString = $_SERVER['QUERY_STRING'] ?? '';
$rawQ           = getRawQueryParameter('q');

/*
 * PHPが通常通りURLデコードした値。
 *
 * ブラウザー:
 *   %3Cscript%3E...
 *
 * Burp:
 *   <script>...
 *
 * のどちらで送っても、$_GETでは最終的に
 * <script>...
 * になる。
 */
$decodedQ = $_GET['q'] ?? '';

function h(string $value): string
{
    return htmlspecialchars(
        $value,
        ENT_QUOTES | ENT_SUBSTITUTE,
        'UTF-8'
    );
}
?>
<!doctype html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <title>XSS Percent-Encoding Lab</title>

    <style>
        body {
            font-family: sans-serif;
            max-width: 900px;
            margin: 40px auto;
            line-height: 1.6;
        }

        code {
            background: #eee;
            padding: 2px 5px;
        }

        pre {
            background: #eee;
            padding: 15px;
            overflow-x: auto;
        }

        table {
            border-collapse: collapse;
            width: 100%;
            margin: 20px 0;
        }

        th, td {
            border: 1px solid #ccc;
            padding: 10px;
            text-align: left;
            vertical-align: top;
        }

        .danger {
            border: 2px solid #c00;
            padding: 20px;
            margin-top: 30px;
        }
    </style>
</head>

<body>

<h1>XSS Percent-Encoding Lab</h1>

<p>
    ブラウザーとBurp Suiteで、
    XSSペイロードの送信方法による違いを確認するためのページです。
</p>

<h2>サーバーが受け取ったデータ</h2>

<table>
    <tr>
        <th>項目</th>
        <th>値</th>
    </tr>

    <tr>
        <td>REQUEST_URI</td>
        <td>
            <code><?= h($_SERVER['REQUEST_URI'] ?? '') ?></code>
        </td>
    </tr>

    <tr>
        <td>QUERY_STRING</td>
        <td>
            <code><?= h($rawQueryString) ?></code>
        </td>
    </tr>

    <tr>
        <td>Raw q</td>
        <td>
            <code><?= h($rawQ) ?></code>
        </td>
    </tr>

    <tr>
        <td>$_GET['q']</td>
        <td>
            <code><?= h($decodedQ) ?></code>
        </td>
    </tr>
</table>

<h2>脆弱な反射部分</h2>

<p>
    以下だけ、意図的にHTMLエスケープしていません。
</p>

<div class="danger">

    <!--
        意図的なXSS脆弱性。

        ポイント:
        $_GETではなくURLデコード前の値を出力している。
    -->

    <?= $rawQ ?>

</div>

</body>
</html>
