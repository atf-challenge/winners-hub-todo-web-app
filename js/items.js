import { api } from './api.js';
import { $, h, toast, requireAuth } from './ui.js';

await requireAuth();
const listId = new URLSearchParams(location.search).get('id');
if (!listId) location.replace('lists.html');
const ul = $('#items');
let items = [], filter = 'all';

try {
  const data = await api.getItems(listId);
  $('#title').textContent = data.list.name;
  document.title = data.list.name + ' · Winners Hub';
  items = data.items.map(item => ({
    ...item,
    status: item.status || (item.done ? 'done' : 'not_started'),
    dueDate: dueDateString(item.dueDate)
  }));
  render();
} catch (e) {
  toast('That list could not be found.', 'err');
  setTimeout(() => location.replace('lists.html'), 1200);
}

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function dueDateString(value) {
  if (!value) return null;
  if (typeof value === 'string') {
    const dateMatch = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (dateMatch) return dateMatch[1];
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

function formatDueDate(value) {
  const dateString = dueDateString(value);
  if (!dateString) return 'Invalid due date';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(dateString + 'T00:00:00Z'));
}

function isOverdue(i) {
  const dateString = dueDateString(i.dueDate);
  return i.status !== 'done' && dateString && dateString < localToday();
}

function render() {
  const notStarted = items.filter(i => i.status === 'not_started').length;
  const inProgress = items.filter(i => i.status === 'in_progress').length;
  const done = items.filter(i => i.status === 'done').length;
  $('#summary').textContent = items.length ? `${notStarted} not started · ${inProgress} in progress · ${done} done` : '';
  $('#progress').style.width = items.length ? (done / items.length * 100) + '%' : '0';
  $('#clear').hidden = !done;
  document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-pressed', t.dataset.f === filter));
  const shown = items.filter(i => filter === 'all' || i.status === filter)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  if (!shown.length) {
    ul.replaceChildren(h('li', { class: 'item muted' }, items.length ? 'Nothing here with this filter.' : 'This list is empty. Add your first item above.'));
    return;
  }
  ul.replaceChildren(...shown.map(row));
}

function row(i) {
  const txt = h('span', { class: 'txt' }, i.text);
  const due = h('span', { class: 'due' + (isOverdue(i) ? ' overdue' : '') }, i.dueDate
    ? (isOverdue(i) ? `Overdue · ${formatDueDate(i.dueDate)}` : `Due ${formatDueDate(i.dueDate)}`)
    : 'No due date');
  const statusSelect = h('select', { class: 'status-select', 'aria-label': `Status for ${i.text}`, onchange: async e => {
    try {
      await api.setStatus(i.id, e.target.value);
      i.status = e.target.value;
      i.done = e.target.value === 'done';
      render();
    } catch (x) { toast(x.message, 'err'); render(); }
  } },
    h('option', { value: 'not_started', selected: i.status === 'not_started' }, 'Not started'),
    h('option', { value: 'in_progress', selected: i.status === 'in_progress' }, 'In progress'),
    h('option', { value: 'done', selected: i.status === 'done' }, 'Done'));
  const li = h('li', { class: 'item status-' + (i.status || 'not_started') + (isOverdue(i) ? ' overdue-item' : '') }, statusSelect,
    h('div', { class: 'item-copy' }, txt, due),
    h('div', { class: 'acts' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Move ${i.text} up`, title: 'Move up', onclick: () => move(i, -1) }, '↑'),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Move ${i.text} down`, title: 'Move down', onclick: () => move(i, 1) }, '↓'),
      h('button', { class: 'btn ghost sm', onclick: () => edit(i, li) }, 'Edit'),
      h('button', { class: 'btn ghost sm', onclick: () => del(i) }, 'Delete')));
  li.draggable = true;
  li.setAttribute('aria-label', i.text);
  li.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', i.id));
  li.addEventListener('dragover', e => e.preventDefault());
  li.addEventListener('drop', async e => {
    e.preventDefault();
    await reorder(e.dataTransfer.getData('text/plain'), i.id);
  });
  return li;
}

async function reorder(movingId, targetId) {
  if (movingId === targetId) return;
  const targetPosition = items.findIndex(i => i.id === targetId);
  try {
    await api.reorderItem(movingId, targetPosition);
    const moving = items.find(i => i.id === movingId);
    items = items.filter(i => i.id !== movingId);
    items.splice(targetPosition, 0, moving);
    items.forEach((item, position) => item.position = position);
    render();
  } catch (x) { toast(x.message, 'err'); }
}

async function move(i, direction) {
  const position = items.findIndex(item => item.id === i.id);
  const target = position + direction;
  if (target < 0 || target >= items.length) return;
  await reorder(i.id, items[target].id);
}

function edit(i, li) {
  const textInput = h('input', { class: 'inline', value: i.text, maxlength: 200, 'aria-label': 'Item text' });
  const dateInput = h('input', { type: 'date', value: i.dueDate || '', 'aria-label': 'Due date' });
  const f = h('form', { class: 'edit-item', novalidate: true, onsubmit: async e => {
    e.preventDefault();
    const text = textInput.value.trim();
    if (!text) return toast('Item text cannot be empty.', 'err');
    try {
      await api.editItem(i.id, text);
      await api.setDueDate(i.id, dateInput.value || null);
      i.text = text;
      i.dueDate = dateInput.value || null;
      render();
    } catch (x) { toast(x.message, 'err'); }
  } }, h('div', { class: 'row edit-fields' }, textInput, dateInput),
    h('div', { class: 'row' }, h('button', { class: 'btn sm' }, 'Save'), h('button', { type: 'button', class: 'btn ghost sm', onclick: render }, 'Cancel')));
  li.replaceChildren(f);
  textInput.focus();
  textInput.select();
}

async function del(i) {
  try { await api.deleteItem(i.id); items = items.filter(x => x.id !== i.id); render(); }
  catch (x) { toast(x.message, 'err'); }
}

$('#new-item').addEventListener('submit', async e => {
  e.preventDefault();
  const text = e.target.text.value.trim();
  const dueDate = e.target.dueDate.value || null;
  if (!text) return toast('Type something to add.', 'err');
  try {
    const item = await api.addItem(listId, text, dueDate);
    items.push({ ...item, status: item.status || 'not_started', dueDate: dueDateString(item.dueDate) });
    e.target.text.value = '';
    e.target.dueDate.value = '';
    render();
  } catch (x) { toast(x.message, 'err'); }
});

$('#tabs').addEventListener('click', e => { const f = e.target.dataset?.f; if (f) { filter = f; render(); } });

$('#clear').addEventListener('click', async () => {
  const gone = items.filter(i => i.status === 'done');
  try { await Promise.all(gone.map(i => api.deleteItem(i.id))); items = items.filter(i => i.status !== 'done'); render(); toast('Completed items cleared'); }
  catch (x) { toast(x.message, 'err'); }
});
