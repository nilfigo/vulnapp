// crawl-lab の画面で使うJavaScript。
// ここで組み立てるリクエストは、HTMLのリンクには現れない。

// トップページ：お知らせをAPIから読む。_ はキャッシュを避けるために毎回変わる。
const notice = document.getElementById('notice');
if (notice) {
  fetch('/api/notice?_=' + Date.now())
    .then((res) => res.json())
    .then((data) => { notice.textContent = 'お知らせ：' + data.notice; });
}

// マイページ：X-Lab-Token ヘッダを付けてAPIを呼ぶ。
const app = document.getElementById('app');
if (app) {
  const headers = { 'X-Lab-Token': app.dataset.token };
  const list = document.getElementById('orders');

  fetch('/api/orders', { headers })
    .then((res) => res.json())
    .then((data) => {
      list.textContent = '';
      for (const order of data.orders || []) {
        const li = document.createElement('li');
        const button = document.createElement('button');
        button.textContent = '注文' + order.id + 'の詳細';
        button.addEventListener('click', () => {
          fetch('/api/orders/' + order.id, { headers })
            .then((res) => res.json())
            .then((detail) => { li.append('：' + detail.item + ' × ' + detail.qty); });
        });
        li.append(order.item + ' ');
        li.append(button);
        list.append(li);
      }
    });

  // 表示名だけを送る。サーバは role も受け付けるが、画面からは送らない。
  document.getElementById('profile-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const displayName = event.target.display_name.value;
    fetch('/api/profile', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ display_name: displayName }),
    })
      .then((res) => res.json())
      .then((data) => { document.getElementById('profile-result').textContent = '保存しました：' + data.display_name; });
  });
}
