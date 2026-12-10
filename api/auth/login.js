import bcrypt from 'bcryptjs';
import { sql } from '../../lib/db.js';
import { createSession } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) return res.status(400).json({ error: 'Please fill in your email and password.' });

  const [user] = await sql`SELECT id, email, password_hash FROM users WHERE email = ${email}`;
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  await createSession(req, res, { id: user.id, email: user.email });
  return res.status(200).json({ id: user.id, email: user.email });
}
