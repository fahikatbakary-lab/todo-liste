// ── Sélecteurs DOM ──────────────────────────────────────────────
const input        = document.getElementById('task-input');
const addBtn       = document.getElementById('add-btn');
const listEl       = document.getElementById('task-list');
const emptyEl      = document.getElementById('empty-state');
const footerCount  = document.getElementById('footer-count');
const progressBar  = document.getElementById('progress');
const progressLeft = document.getElementById('progress-left');
const progressRight= document.getElementById('progress-right');
const dateLabel    = document.getElementById('date-label');

// ── Date ────────────────────────────────────────────────────────
const DAYS   = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const MONTHS = ['janv','févr','mars','avr','mai','juin','juil','août','sept','oct','nov','déc'];

const now = new Date();
dateLabel.textContent =
  `${DAYS[now.getDay()]} ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

// ── État ─────────────────────────────────────────────────────────
let tasks = [];
try { tasks = JSON.parse(localStorage.getItem('bky-tasks') || '[]'); } catch (e) {}
let filter = 'all';

// ── Persistance ──────────────────────────────────────────────────
function save() {
  try { localStorage.setItem('bky-tasks', JSON.stringify(tasks)); } catch (e) {}
}

// ── Utilitaire : échapper le HTML ────────────────────────────────
function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Rendu ────────────────────────────────────────────────────────
function render() {
  listEl.innerHTML = '';

  const visible = tasks.filter(t =>
    filter === 'all'  ? true :
    filter === 'done' ? t.done :
    !t.done
  );

  // Affichage des tâches
  visible.forEach(t => {
    const div = document.createElement('div');
    div.className  = 'task-item' + (t.done ? ' done' : '');
    div.dataset.id = t.id;

    div.innerHTML = `
      <div class="check-wrap" title="${t.done ? 'Marquer à faire' : 'Marquer comme terminée'}">
        <div class="check-icon">
          <svg viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <polyline points="1.5,5 4,7.5 8.5,2.5"
              stroke="white" stroke-width="1.5"
              stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
      <span class="task-text">${escHtml(t.text)}</span>
      <button class="del-btn" title="Supprimer">×</button>
    `;

    div.querySelector('.check-wrap').addEventListener('click', () => toggle(t.id));
    div.querySelector('.del-btn').addEventListener('click', () => remove(t.id, div));

    listEl.appendChild(div);
  });

  // État vide
  emptyEl.style.display = visible.length === 0 ? 'block' : 'none';

  // Compteurs des filtres
  const total     = tasks.length;
  const doneCount = tasks.filter(t => t.done).length;
  const todoCount = total - doneCount;

  document.getElementById('cnt-all').textContent  = total;
  document.getElementById('cnt-todo').textContent = todoCount;
  document.getElementById('cnt-done').textContent = doneCount;

  // Barre de progression
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  progressBar.style.width    = pct + '%';
  progressLeft.textContent   = `${doneCount} terminée${doneCount > 1 ? 's' : ''}`;
  progressRight.textContent  = pct + '%';

  // Compteur footer
  footerCount.textContent = total > 0
    ? `${total} tâche${total > 1 ? 's' : ''} au total`
    : '';
}

// ── Actions ───────────────────────────────────────────────────────
function addTask() {
  const text = input.value.trim();
  if (!text) {
    input.focus();
    input.style.outline = '1px solid rgba(247,110,110,0.5)';
    setTimeout(() => input.style.outline = '', 600);
    return;
  }
  tasks.unshift({ id: Date.now(), text, done: false });
  save();
  render();
  input.value = '';
  input.focus();
}

function toggle(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.done = !task.done;
    save();
    render();
  }
}

function remove(id, el) {
  el.classList.add('removing');
  setTimeout(() => {
    tasks = tasks.filter(t => t.id !== id);
    save();
    render();
  }, 200);
}

// ── Événements ────────────────────────────────────────────────────
addBtn.addEventListener('click', addTask);

input.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    render();
  });
});

// ── Init ──────────────────────────────────────────────────────────
render();
