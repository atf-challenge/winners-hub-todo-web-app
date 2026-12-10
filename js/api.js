/* MOCK API — stores data in this browser's localStorage so the UI works end to end.
   TODO(backend): replace the body of each function with a real fetch() call.
   Keep the function names, arguments and return shapes so no UI code changes.
   The mock stores passwords in plain text for demo only. Never do this for real. */
const K = { u: 'wh_users', s: 'wh_session', d: 'wh_data' };
const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const wait = () => new Promise(r => setTimeout(r, 200));
const uid = () => Math.random().toString(36).slice(2, 10);
const pub = u => ({ id: u.id, email: u.email });
function mine() {
  const s = read(K.s, null);
  if (!s) throw new Error('Not authenticated');
  const d = read(K.d, {});
  d[s] = d[s] || { lists: [], items: [] };
  return [d, d[s]];
}
const save = d => write(K.d, d);
const find = (arr, id) => { const x = arr.find(i => i.id === id); if (!x) throw new Error('Not found'); return x; };

export const api = {
  // POST /api/auth/signup -> {id,email}. Error: duplicate email
  async signup(email, pw) {
    await wait();
    const users = read(K.u, []), e = email.toLowerCase();
    if (users.some(u => u.email === e)) throw new Error('An account with this email already exists.');
    const user = { id: uid(), email: e, pw };
    write(K.u, [...users, user]); write(K.s, user.id);
    const [d, m] = mine(), lid = uid();
    m.lists.push({ id: lid, name: 'Getting started' });
    m.items.push({ id: uid(), listId: lid, text: 'Tick this item off', done: false },
                 { id: uid(), listId: lid, text: 'Create your own list', done: true });
    save(d);
    return pub(user);
  },
  // POST /api/auth/login -> {id,email}. Error: wrong credentials
  async login(email, pw) {
    await wait();
    const user = read(K.u, []).find(u => u.email === email.toLowerCase() && u.pw === pw);
    if (!user) throw new Error('Incorrect email or password.');
    write(K.s, user.id);
    return pub(user);
  },
  // POST /api/auth/logout
  async logout() { write(K.s, null); },
  // GET /api/me -> {id,email}. Must reject when signed out
  async me() {
    const u = read(K.u, []).find(x => x.id === read(K.s, null));
    if (!u) throw new Error('Not authenticated');
    return pub(u);
  },
  // GET /api/lists -> [{id,name,openCount}]
  async getLists() {
    await wait(); const [, m] = mine();
    return m.lists.map(l => ({ ...l, openCount: m.items.filter(i => i.listId === l.id && !i.done).length }));
  },
  // POST /api/lists {name}
  async createList(name) { const [d, m] = mine(); const l = { id: uid(), name }; m.lists.unshift(l); save(d); return { ...l, openCount: 0 }; },
  // PATCH /api/lists/:id {name}
  async renameList(id, name) { const [d, m] = mine(); find(m.lists, id).name = name; save(d); },
  // DELETE /api/lists/:id
  async deleteList(id) { const [d, m] = mine(); m.lists = m.lists.filter(l => l.id !== id); m.items = m.items.filter(i => i.listId !== id); save(d); },
  // GET /api/lists/:id/items -> {list:{id,name}, items:[{id,text,done}]}
  async getItems(listId) { await wait(); const [, m] = mine(); return { list: find(m.lists, listId), items: m.items.filter(i => i.listId === listId) }; },
  // POST /api/lists/:id/items {text}
  async addItem(listId, text) { const [d, m] = mine(); find(m.lists, listId); const i = { id: uid(), listId, text, done: false }; m.items.push(i); save(d); return i; },
  // PATCH /api/items/:id {text}
  async editItem(id, text) { const [d, m] = mine(); find(m.items, id).text = text; save(d); },
  // PATCH /api/items/:id {done}
  async toggleItem(id, done) { const [d, m] = mine(); find(m.items, id).done = done; save(d); },
  // DELETE /api/items/:id
  async deleteItem(id) { const [d, m] = mine(); m.items = m.items.filter(i => i.id !== id); save(d); },
};
