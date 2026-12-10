import { api } from './api.js';
import { $, h, toast, requireAuth } from './ui.js';

await requireAuth();
const listId = new URLSearchParams(location.search).get('id');
if (!listId) location.replace('lists.html');
const ul = $('#items');
let items = [], filter = 'all';

try {
  const data = await api.getItems(listId);
  $('#title').textContent = data.list.name; document.title = data.list.name + ' · Winners Hub';
  items = data.items; render();
} catch (e) { toast('That list could not be found.', 'err'); setTimeout(() => location.replace('lists.html'), 1200); }

function render() {
  const done = items.filter(i => i.done).length, open = items.length - done;
  $('#summary').textContent = items.length ? `${open} open, ${done} done` : '';
  $('#progress').style.width = items.length ? (done / items.length * 100) + '%' : '0';
  $('#clear').hidden = !done;
  document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-pressed', t.dataset.f === filter));
  const shown = items.filter(i => filter === 'all' || (filter === 'done') === i.done)
                     .sort((a, b) => a.done - b.done);
  if (!shown.length) {
    ul.replaceChildren(h('li', { class: 'item muted' }, items.length ? 'Nothing here with this filter.' : 'This list is empty. Add your first item above.'));
    return;
  }
  ul.replaceChildren(...shown.map(row));
}

function row(i) {
  const txt = h('span', { class: 'txt' }, i.text);
  const box = h('input', { type: 'checkbox', checked: i.done, 'aria-label': 'Mark done', onchange: async e => {
    try { await api.toggleItem(i.id, e.target.checked); i.done = e.target.checked; render(); }
    catch (x) { e.target.checked = i.done; toast(x.message, 'err'); }
  } });
  const li = h('li', { class: 'item' + (i.done ? ' done' : '') }, box, txt,
    h('div', { class: 'acts' },
      h('button', { class: 'btn ghost sm', onclick: () => edit(i, li, txt) }, 'Edit'),
      h('button', { class: 'btn ghost sm', onclick: () => del(i) }, 'Delete')));
  return li;
}

function edit(i, li, txt) {
  const input = h('input', { class: 'inline', value: i.text, maxlength: 200, 'aria-label': 'Item text' });
  const f = h('form', { class: 'row', style: 'flex:1', novalidate: true, onsubmit: async e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return toast('Item text cannot be empty.', 'err');
    try { await api.editItem(i.id, text); i.text = text; render(); }
    catch (x) { toast(x.message, 'err'); }
  } }, input, h('button', { class: 'btn sm' }, 'Save'), h('button', { type: 'button', class: 'btn ghost sm', onclick: render }, 'Cancel'));
  li.replaceChildren(f); input.focus(); input.select();
}

async function del(i) {
  try { await api.deleteItem(i.id); items = items.filter(x => x.id !== i.id); render(); }
  catch (x) { toast(x.message, 'err'); }
}

$('#new-item').addEventListener('submit', async e => {
  e.preventDefault();
  const input = e.target.text, text = input.value.trim();
  if (!text) return toast('Type something to add.', 'err');
  try { items.push(await api.addItem(listId, text)); input.value = ''; render(); }
  catch (x) { toast(x.message, 'err'); }
});

$('#tabs').addEventListener('click', e => { const f = e.target.dataset?.f; if (f) { filter = f; render(); } });

$('#clear').addEventListener('click', async () => {
  const gone = items.filter(i => i.done);
  try { await Promise.all(gone.map(i => api.deleteItem(i.id))); items = items.filter(i => !i.done); render(); toast('Completed items cleared'); }
  catch (x) { toast(x.message, 'err'); }
});
