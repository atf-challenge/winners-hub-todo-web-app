import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  console.warn('DATABASE_URL is not configured.');
}

export const sql = neon(process.env.DATABASE_URL || 'postgresql://unused:unused@localhost/unused');
