'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('login-form');
  const errorEl = document.getElementById('login-error');

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    errorEl.style.display = 'none';
    const formData = new FormData(form);
    try {
      await api('POST', '/api/login', {
        username: formData.get('username'),
        password: formData.get('password'),
      });
      const params = new URLSearchParams(window.location.search);
      window.location.href = params.get('next') || '/';
    } catch (e) {
      errorEl.textContent = e.message;
      errorEl.style.display = 'block';
    }
  });

  try {
    const { accounts } = await api('GET', '/api/demo-accounts');
    const tbody = document.querySelector('#accounts-table tbody');
    tbody.innerHTML = accounts
      .map((a) => `<tr><td>${a.username}</td><td>${a.password}</td><td>${a.role}</td></tr>`)
      .join('');
  } catch (e) {
    // アカウント一覧の取得に失敗しても致命的ではないため握りつぶす。
  }
});
