import { readdirSync, readFileSync, existsSync } from 'node:fs';

const required = ['index.html', 'lists.html', 'list.html', 'login.html', 'signup.html', 'js/api.js'];
for (const path of required) {
  if (!existsSync(path)) throw new Error(`Missing required file: ${path}`);
}

for (const entry of readdirSync('api', { recursive: true })) {
  if (String(entry).endsWith('.js')) {
    readFileSync(`api/${entry}`, 'utf8');
  }
}

console.log('Static files and API routes are present.');
