'use strict';

const CATEGORY_LABEL = {
  'access-control': '認証・認可',
  xss: 'XSS',
  sqli: 'SQLインジェクション',
};

const STATUS_LABEL = {
  not_started: '未着手',
  researching: '調査中',
  reported: '報告済み',
  completed: '完了',
};

async function loadExercises() {
  try {
    const { exercises } = await api('GET', '/api/exercises');
    document.getElementById('exercise-section').style.display = 'block';
    document.getElementById('reset-section').style.display = 'block';
    const list = document.getElementById('exercise-list');
    list.innerHTML = exercises
      .map(
        (ex) => `<li>
          <div>
            <div><strong>${ex.title}</strong></div>
            <div class="muted">${CATEGORY_LABEL[ex.category] || ex.category} / 難易度: ${ex.difficulty}</div>
          </div>
          <div>
            <span class="badge badge-${ex.progress}">${STATUS_LABEL[ex.progress] || ex.progress}</span>
            <a href="${ex.launchUrl}">脆弱版を開く</a>
            <a href="/exercise.html?slug=${encodeURIComponent(ex.slug)}">課題詳細</a>
          </div>
        </li>`
      )
      .join('');
  } catch (e) {
    document.getElementById('logged-out-notice').style.display = 'block';
  }
}

async function setupReset() {
  const btn = document.getElementById('reset-button');
  const msg = document.getElementById('reset-message');
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      await api('POST', '/api/reset');
      msg.textContent = 'データを初期化しました。';
      msg.style.display = 'block';
      await loadExercises();
    } catch (e) {
      msg.textContent = `初期化に失敗しました: ${e.message}`;
      msg.style.display = 'block';
    } finally {
      btn.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadExercises();
  setupReset();
});
