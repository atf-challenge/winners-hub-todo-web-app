import { api } from './api.js';
export const $ = (s, r = document) => r.querySelector(s);

// Builds elements safely: strings become text nodes, so user input can never inject HTML.
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter(k => k != null));
  return e;
}

export function toast(msg, type = '') {
  const t = h('div', { class: 'toast ' + type, role: 'status' }, msg);
  document.body.append(t); setTimeout(() => t.remove(), 2800);
}

export function confirmBox(title, msg, okLabel = 'Delete') {
  return new Promise(res => {
    const d = h('dialog', {}, h('h3', {}, title), h('p', {}, msg),
      h('div', { class: 'row end' },
        h('button', { class: 'btn ghost', onclick: () => d.close('no') }, 'Cancel'),
        h('button', { class: 'btn danger', onclick: () => d.close('yes') }, okLabel)));
    d.addEventListener('close', () => { res(d.returnValue === 'yes'); d.remove(); });
    document.body.append(d); d.showModal();
  });
}

// Call at the top of every protected page. Redirects to login when signed out.
export async function requireAuth() {
  try {
    const user = await api.me();
    $('#who').textContent = user.email;
    $('#logout').onclick = async () => { await api.logout(); location.replace('login.html'); };
    return user;
  } catch { location.replace('login.html'); return new Promise(() => {}); }
}
