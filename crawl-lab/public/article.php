<?php
// GET /article.php?view=…：1つのファイルで、view の値によって別の画面を出す。
//   view=list            記事の一覧（だれでも）
//   view=detail&id=N     記事の詳細（だれでも）
//   view=edit&id=N       編集画面（ログインが必要）。POSTで保存する
//   view=delete&id=N     記事の削除（ログインが必要）。GETで状態が変わる
require_once __DIR__ . '/../src/bootstrap.php';

$view = (string) ($_GET['view'] ?? 'list');
$id = (int) ($_GET['id'] ?? 0);
$edited = store_load('articles');
$article = null;
if (isset(ARTICLES[$id]) && !in_array($id, $edited['deleted'] ?? [], true)) {
    $article = array_merge(ARTICLES[$id], $edited['bodies'][$id] ?? []);
}

switch ($view) {
    case 'list':
        page_header('記事の一覧');
        echo '<ul>';
        foreach (ARTICLES as $aid => $a) {
            if (!in_array($aid, $edited['deleted'] ?? [], true)) {
                echo '<li><a href="/article.php?view=detail&amp;id=' . $aid . '">' . h($a['title']) . '</a></li>';
            }
        }
        echo '</ul>';
        break;

    case 'detail':
        if ($article === null) {
            not_found();
        }
        page_header($article['title']);
        echo '<p>' . h($article['body']) . '</p>';
        if (current_user() !== null) {
            echo '<p><a href="/article.php?view=edit&amp;id=' . $id . '">編集する</a></p>';
        }
        break;

    case 'edit':
        require_login();
        if ($article === null) {
            not_found();
        }
        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
            check_csrf();
            $edited['bodies'][$id] = ['body' => mb_substr((string) ($_POST['body'] ?? ''), 0, 200)];
            store_save('articles', $edited);
            header('Location: /article.php?view=detail&id=' . $id);
            exit;
        }
        page_header($article['title'] . 'の編集');
        echo '<form method="post" action="/article.php?view=edit&amp;id=' . $id . '">';
        echo '<input type="hidden" name="csrf" value="' . h(csrf_token()) . '">';
        echo '<textarea name="body">' . h($article['body']) . '</textarea><button type="submit">保存</button></form>';
        echo '<p><a href="/article.php?view=delete&amp;id=' . $id . '">この記事を削除する</a></p>';
        break;

    case 'delete':
        require_login();
        if ($article === null) {
            not_found();
        }
        $edited['deleted'][] = $id;
        store_save('articles', $edited);
        page_header('削除しました');
        echo '<p>「' . h($article['title']) . '」を削除しました。</p>';
        break;

    default:
        not_found();
}
page_footer();
