async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

export const api = {
  signup: (email, password) => request('/api/auth/signup', { method: 'POST', body: JSON.stringify({ email, password }) }),
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/me'),
  getLists: () => request('/api/lists'),
  createList: name => request('/api/lists', { method: 'POST', body: JSON.stringify({ name }) }),
  renameList: (id, name) => request(`/api/lists/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ name }) }),
  deleteList: id => request(`/api/lists/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getItems: listId => request(`/api/lists/${encodeURIComponent(listId)}/items`),
  addItem: (listId, text, dueDate = null) => request(`/api/lists/${encodeURIComponent(listId)}/items`, { method: 'POST', body: JSON.stringify({ text, dueDate }) }),
  editItem: (id, text) => request(`/api/items/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ text }) }),
  setDueDate: (id, dueDate) => request(`/api/items/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ dueDate }) }),
  reorderItem: (id, position) => request(`/api/items/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ position }) }),
  setStatus: (id, status) => request(`/api/items/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  toggleItem: (id, done) => request(`/api/items/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ done }) }),
  deleteItem: id => request(`/api/items/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
