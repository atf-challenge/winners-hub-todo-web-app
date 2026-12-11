import { neon } from '@neondatabase/serverless';

function envValue(name) {
  const value = (process.env[name] || '').trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}

const databaseUrl = envValue('DATABASE_URL');

if (!databaseUrl) {
  console.warn('DATABASE_URL is not configured.');
}

export const sql = neon(databaseUrl || 'postgresql://unused:unused@localhost/unused');
