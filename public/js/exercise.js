'use strict';

const params = new URLSearchParams(window.location.search);
const slug = params.get('slug');
let currentStep = 1;

function el(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.firstElementChild;
}

async function loadExercise() {
  if (!slug) {
    document.getElementById('ex-title').textContent = '課題が指定されていません。';
    return;
  }
  const data = await api('GET', `/api/exercises/${encodeURIComponent(slug)}?step=${currentStep}`);
  currentStep = data.hintStep;

  document.getElementById('ex-title').textContent = data.title;
  document.getElementById('ex-background').textContent = data.background;
  document.getElementById('ex-tags').innerHTML =
    `<span class="tag">${data.category}</span><span class="tag">難易度: ${data.difficulty}</span>` +
    `<span class="badge badge-${data.progress}">${data.progress}</span>`;

  document.getElementById('ex-target-urls').innerHTML = data.targetUrls
    .map((u) => `<li><code>${u}</code></li>`)
    .join('');

  document.getElementById('ex-hints').innerHTML = data.hints.map((h) => `<li>${h}</li>`).join('');
  document.getElementById('more-hint-button').style.display = currentStep >= data.hintsTotal ? 'none' : 'inline-block';

  document.getElementById('ex-expected').innerHTML = data.expectedFindings.map((f) => `<li>${f}</li>`).join('');

  const modelSection = document.getElementById('model-answer-section');
  if (data.modelAnswer) {
    modelSection.style.display = 'block';
    document.getElementById('model-answer-body').innerHTML = `
      <p><strong>CWE:</strong> ${data.modelAnswer.cwe}</p>
      <p><strong>OWASP分類:</strong> ${data.modelAnswer.owasp}</p>
      <p><strong>概要:</strong> ${data.modelAnswer.summary}</p>
      <p><strong>修正案:</strong> ${data.modelAnswer.remediation}</p>
    `;
  } else {
    modelSection.style.display = 'none';
  }
}

async function loadNotes() {
  const { notes } = await api('GET', `/api/notes/${encodeURIComponent(slug)}`);
  document.getElementById('note-list').innerHTML = notes
    .map((n) => `<li><div class="muted">${new Date(n.created_at).toLocaleString('ja-JP')}</div><div>${escapeForDisplay(n.body)}</div></li>`)
    .join('') || '<li class="muted">まだメモがありません。</li>';
}

async function loadFindings() {
  const { findings } = await api('GET', `/api/findings/${encodeURIComponent(slug)}`);
  document.getElementById('finding-list').innerHTML = findings
    .map(
      (f) => `<li>
        <div><strong>${escapeForDisplay(f.title)}</strong> <span class="badge badge-${f.status === 'completed' ? 'completed' : 'reported'}">${f.status}</span></div>
        <div class="muted">${escapeForDisplay(f.endpoint)} / 深刻度: ${f.severity}</div>
        <div>${escapeForDisplay(f.steps)}</div>
        ${f.status !== 'completed' ? `<button data-finding-id="${f.id}" class="complete-finding-button">完了にする</button>` : ''}
      </li>`
    )
    .join('') || '<li class="muted">まだレポートがありません。</li>';

  document.querySelectorAll('.complete-finding-button').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api('PATCH', `/api/findings/${btn.dataset.findingId}`, { status: 'completed' });
      await loadFindings();
      await loadExercise();
    });
  });
}

function escapeForDisplay(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await loadExercise();
    await loadNotes();
    await loadFindings();
  } catch (e) {
    document.getElementById('ex-title').textContent = 'ログインしてください。';
    return;
  }

  document.getElementById('more-hint-button').addEventListener('click', async () => {
    currentStep += 1;
    await loadExercise();
  });

  document.getElementById('note-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const body = new FormData(ev.target).get('body');
    await api('POST', '/api/notes', { exerciseSlug: slug, body });
    ev.target.reset();
    await loadNotes();
    await loadExercise();
  });

  document.getElementById('finding-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const payload = { exerciseSlug: slug };
    for (const key of ['title', 'endpoint', 'steps', 'impact', 'severity', 'remediation']) {
      payload[key] = fd.get(key);
    }
    await api('POST', '/api/findings', payload);
    ev.target.reset();
    await loadFindings();
    await loadExercise();
  });

  document.getElementById('mark-complete-button').addEventListener('click', async () => {
    await api('PATCH', `/api/progress/${encodeURIComponent(slug)}`, { status: 'completed' });
    await loadExercise();
  });
});
