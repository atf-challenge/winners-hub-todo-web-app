import { api } from './api.js';
import { $, h, toast, confirmBox, requireAuth } from './ui.js';

await requireAuth();
const grid = $('#grid');
let lists = [];

async function load() {
  try { lists = await api.getLists(); render(); }
  catch (e) { grid.replaceChildren(h('p', { class: 'error' }, 'Could not load your lists. ' + e.message)); }
}

function render() {
  $('#count').textContent = lists.length ? `${lists.length} list${lists.length > 1 ? 's' : ''}` : '';
  if (!lists.length) {
    grid.replaceChildren(h('div', { class: 'empty' }, h('h3', {}, 'No lists yet'), h('p', {}, 'Name your first list above to get started.')));
    return;
  }
  grid.replaceChildren(...lists.map(card));
}

function card(l) {
  const openUrl = 'list.html?id=' + encodeURIComponent(l.id);
  const head = h('div', { class: 'list-card-head' },
    h('a', { class: 'list-title', href: openUrl, 'aria-label': `Open ${l.name}` }, l.name));
  const notStarted = l.notStartedCount ?? l.openCount ?? 0;
  const inProgress = l.inProgressCount ?? 0;
  const done = l.doneCount ?? 0;
  return h('article', { class: 'card list-card' }, head,
    h('div', { class: 'status-summary', 'aria-label': 'Task status counts' },
      h('span', { class: 'badge' }, `${notStarted} not started`),
      h('span', { class: 'badge progress' }, `${inProgress} in progress`),
      h('span', { class: 'badge zero' }, `${done} done`)),
    h('div', { class: 'foot' },
      h('a', { class: 'btn sm open-list', href: openUrl, 'aria-label': `Open ${l.name}` }, 'Open list →'),
      h('div', { class: 'acts' },
        h('button', { class: 'btn ghost sm', onclick: () => rename(l, head) }, 'Rename'),
        h('button', { class: 'btn ghost sm', onclick: () => remove(l) }, 'Delete'))));
}

function rename(l, head) {
  const input = h('input', { class: 'inline', value: l.name, maxlength: 60, 'aria-label': 'List name' });
  const f = h('form', { class: 'row', novalidate: true, onsubmit: async e => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) return toast('A list needs a name.', 'err');
    try { await api.renameList(l.id, name); l.name = name; render(); toast('List renamed'); }
    catch (x) { toast(x.message, 'err'); }
  } }, input, h('button', { class: 'btn sm' }, 'Save'), h('button', { type: 'button', class: 'btn ghost sm', onclick: render }, 'Cancel'));
  head.replaceChildren(f); input.focus(); input.select();
}

async function remove(l) {
  if (!await confirmBox('Delete this list?', `"${l.name}" and all its items will be removed.`)) return;
  try { await api.deleteList(l.id); lists = lists.filter(x => x.id !== l.id); render(); toast('List deleted'); }
  catch (x) { toast(x.message, 'err'); }
}

$('#new-list').addEventListener('submit', async e => {
  e.preventDefault();
  const input = e.target.name, name = input.value.trim();
  if (!name) return toast('Enter a name for your list.', 'err');
  try { const l = await api.createList(name); lists.unshift(l); input.value = ''; render(); }
  catch (x) { toast(x.message, 'err'); }
});

load();
