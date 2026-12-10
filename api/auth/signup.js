import bcrypt from 'bcryptjs';
import { sql } from '../../lib/db.js';
import { createSession } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) return res.status(400).json({ error: 'Please fill in your email and password.' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (password.length < 8) return res.status(400).json({ error: 'Use a password with at least 8 characters.' });

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const [user] = await sql`INSERT INTO users (email, password_hash) VALUES (${email}, ${passwordHash}) RETURNING id, email`;
    const [list] = await sql`INSERT INTO lists (user_id, name) VALUES (${user.id}, ${'Getting started'}) RETURNING id`;
    await sql`INSERT INTO items (list_id, text, done) VALUES
      (${list.id}, ${'Tick this item off'}, FALSE),
      (${list.id}, ${'Create your own list'}, TRUE)`;
    await createSession(req, res, user);
    return res.status(201).json({ id: user.id, email: user.email });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'An account with this email already exists.' });
    console.error(error);
    return res.status(500).json({ error: 'Could not create your account.' });
  }
}
