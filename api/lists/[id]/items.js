import { sql } from '../../../lib/db.js';
import { requireUser } from '../../../lib/auth.js';

export default async function handler(req, res) {
  const user = await requireUser(req);
  if (!user) return res.status(401).json({ error: 'Not authenticated.' });
  const listId = req.query.id;

  const [list] = await sql`SELECT id, name FROM lists WHERE id = ${listId} AND user_id = ${user.id}`;
  if (!list) return res.status(404).json({ error: 'List not found.' });

  if (req.method === 'GET') {
    const items = await sql`SELECT id, text, done FROM items WHERE list_id = ${listId} ORDER BY created_at ASC`;
    return res.status(200).json({ list, items });
  }

  if (req.method === 'POST') {
    const text = String(req.body?.text || '').trim();
    if (!text) return res.status(400).json({ error: 'Type something to add.' });
    if (text.length > 200) return res.status(400).json({ error: 'Items must be 200 characters or fewer.' });
    const [item] = await sql`INSERT INTO items (list_id, text) VALUES (${listId}, ${text}) RETURNING id, text, done`;
    return res.status(201).json(item);
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
