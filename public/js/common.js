'use strict';

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  if (!res.ok) {
    const message = (data && data.error) || `リクエストに失敗しました (HTTP ${res.status})`;
    throw new Error(message);
  }
  return data;
}

async function renderNavUser() {
  const el = document.getElementById('nav-user');
  if (!el) return;
  try {
    const { user } = await api('GET', '/api/session');
    if (user) {
      const profileUrl = `/lab/vulnerable/profile/${encodeURIComponent(user.id)}`;
      el.innerHTML = `<a href="${profileUrl}" aria-label="自分のプロフィールを開く">${user.username}</a> (${user.role}) | <a href="#" id="logout-link">ログアウト</a>`;
      const link = document.getElementById('logout-link');
      if (link) {
        link.addEventListener('click', async (ev) => {
          ev.preventDefault();
          await api('POST', '/api/logout');
          window.location.href = '/login.html';
        });
      }
    } else {
      el.innerHTML = '<a href="/login.html">ログイン</a>';
    }
  } catch (e) {
    el.textContent = '';
  }
}

document.addEventListener('DOMContentLoaded', renderNavUser);
