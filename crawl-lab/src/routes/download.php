<?php
// GET /download/{file}：ファイル名に見えるが、パスの最後の部分がパラメータ。
// 決められたファイル名だけを受け付け、実在のファイルは読まない。
$name = (string) $param;
if (!isset(DOWNLOADS[$name])) {
    not_found();
}
header('Content-Type: text/plain; charset=utf-8');
header('Content-Disposition: attachment; filename="' . $name . '"');
echo DOWNLOADS[$name];
