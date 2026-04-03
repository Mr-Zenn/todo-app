const taskInput    = document.getElementById('taskInput');
const addBtn       = document.getElementById('addBtn');
const taskList     = document.getElementById('taskList');
const emptyMsg     = document.getElementById('emptyMsg');
const filterBtns   = document.querySelectorAll('.filter-btn');
const themeToggle  = document.getElementById('themeToggle');
const resetBtn     = document.getElementById('resetBtn');
const historyBtn   = document.getElementById('historyBtn');
const historyOverlay = document.getElementById('historyOverlay');
const historyList  = document.getElementById('historyList');
const historyEmpty = document.getElementById('historyEmpty');
const closeHistory = document.getElementById('closeHistory');
const selectAllBtn = document.getElementById('selectAllBtn');
const clearSelected = document.getElementById('clearSelected');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let history = JSON.parse(localStorage.getItem('taskHistory')) || [];
let currentFilter = 'all';

// ── Persistence ──────────────────────────────────────────────
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function saveHistory() {
  localStorage.setItem('taskHistory', JSON.stringify(history));
}

function pushHistory(task, reason) {
  history.unshift({ ...task, removedAt: Date.now(), reason });
  saveHistory();
}

// ── CRUD ─────────────────────────────────────────────────────
function addTask(text) {
  text = text.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text, completed: false });
  saveTasks();
  renderTasks();
  taskInput.value = '';
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) pushHistory(task, 'deleted');
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

// ── Render ────────────────────────────────────────────────────
function getFiltered() {
  if (currentFilter === 'completed') return tasks.filter(t => t.completed);
  if (currentFilter === 'pending')   return tasks.filter(t => !t.completed);
  return tasks;
}

function createTaskEl(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.completed ? ' completed' : ''}`;
  li.innerHTML = `
    <input type="checkbox" ${task.completed ? 'checked' : ''} />
    <span class="checkmark"></span>
    <span class="task-text">${escapeHtml(task.text)}</span>
    <button class="delete-btn" title="Delete">✕</button>
  `;
  li.querySelector('.checkmark').addEventListener('click', () => toggleTask(task.id));
  li.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));
  return li;
}

function renderTasks() {
  const filtered = getFiltered();
  taskList.innerHTML = '';
  filtered.forEach(task => taskList.appendChild(createTaskEl(task)));
  emptyMsg.style.display = filtered.length === 0 ? 'block' : 'none';
}

// ── Helpers ───────────────────────────────────────────────────
function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Events ────────────────────────────────────────────────────
addBtn.addEventListener('click', () => addTask(taskInput.value));

taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask(taskInput.value);
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// ── Reset ──────────────────────────────────────────────────────
function resetTasks() {
  if (!tasks.length) return;
  tasks.forEach(t => pushHistory(t, 'reset'));
  tasks = [];
  saveTasks();
  renderTasks();
}

// ── History Modal ──────────────────────────────────────────────
function openHistory() {
  renderHistory();
  historyOverlay.classList.remove('hidden');
}

function closeHistoryModal() {
  historyOverlay.classList.add('hidden');
}

function renderHistory() {
  historyList.innerHTML = '';
  historyEmpty.style.display = history.length === 0 ? 'block' : 'none';
  history.forEach((entry, idx) => {
    const li = document.createElement('li');
    li.className = 'history-item';
    li.dataset.idx = idx;
    li.innerHTML = `
      <span class="hist-check"></span>
      <span class="hist-text">${escapeHtml(entry.text)}</span>
      <span class="hist-badge ${entry.reason}">${entry.reason}</span>
    `;
    li.addEventListener('click', () => {
      li.classList.toggle('selected');
      syncSelectAllLabel();
    });
    historyList.appendChild(li);
  });
  syncSelectAllLabel();
}

function syncSelectAllLabel() {
  const items = historyList.querySelectorAll('.history-item');
  const allSelected = items.length > 0 && [...items].every(i => i.classList.contains('selected'));
  selectAllBtn.textContent = allSelected ? 'Deselect All' : 'Select All';
}

resetBtn.addEventListener('click', resetTasks);
historyBtn.addEventListener('click', openHistory);
closeHistory.addEventListener('click', closeHistoryModal);
historyOverlay.addEventListener('click', e => { if (e.target === historyOverlay) closeHistoryModal(); });

selectAllBtn.addEventListener('click', () => {
  const items = historyList.querySelectorAll('.history-item');
  const allSelected = [...items].every(i => i.classList.contains('selected'));
  items.forEach(i => i.classList.toggle('selected', !allSelected));
  syncSelectAllLabel();
});

clearSelected.addEventListener('click', () => {
  const selected = [...historyList.querySelectorAll('.history-item.selected')]
    .map(i => parseInt(i.dataset.idx));
  if (!selected.length) return;
  history = history.filter((_, i) => !selected.includes(i));
  saveHistory();
  renderHistory();
});


function initTheme() {
  const isDark = localStorage.getItem('theme') === 'dark';
  document.body.classList.toggle('dark', isDark);
  themeToggle.textContent = isDark ? '☀️' : '🌙';
}

function toggleTheme() {
  const isDark = document.body.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  themeToggle.textContent = isDark ? '☀️' : '🌙';
}

themeToggle.addEventListener('click', toggleTheme);

// ── Init ──────────────────────────────────────────────────────
initTheme();
renderTasks();
