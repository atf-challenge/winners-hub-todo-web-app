import { api } from './api.js';
import { $ } from './ui.js';

const form = $('#auth-form'), err = $('#error'), mode = form.dataset.mode;
const btn = form.querySelector('button'), label = btn.textContent;
api.me().then(() => location.replace('lists.html')).catch(() => {});

const show = m => { err.textContent = m; err.hidden = false; };

form.addEventListener('submit', async e => {
  e.preventDefault(); err.hidden = true;
  const email = form.email.value.trim(), pw = form.password.value;
  if (!email || !pw) return show('Please fill in your email and password.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return show('Enter a valid email address.');
  if (mode === 'signup' && pw.length < 8) return show('Use a password with at least 8 characters.');
  btn.disabled = true; btn.textContent = 'Please wait…';
  try {
    await api[mode](email, pw); // TODO(backend): api.js login/signup call the real endpoints
    location.replace('lists.html');
  } catch (x) { show(x.message); btn.disabled = false; btn.textContent = label; }
});
