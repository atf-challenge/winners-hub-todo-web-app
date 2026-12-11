import { sql } from '../../../lib/db.js';
import { requireUser } from '../../../lib/auth.js';

export default async function handler(req, res) {
  const user = await requireUser(req);
  if (!user) return res.status(401).json({ error: 'Not authenticated.' });
  const listId = req.query.id;

  const [list] = await sql`SELECT id, name FROM lists WHERE id = ${listId} AND user_id = ${user.id}`;
  if (!list) return res.status(404).json({ error: 'List not found.' });

  if (req.method === 'GET') {
    const items = await sql`SELECT id, text, done, status, due_date::text AS "dueDate", position FROM items WHERE list_id = ${listId} ORDER BY position ASC NULLS LAST, created_at ASC`;
    return res.status(200).json({ list, items });
  }

  if (req.method === 'POST') {
    const text = String(req.body?.text || '').trim();
    if (!text) return res.status(400).json({ error: 'Type something to add.' });
    if (text.length > 200) return res.status(400).json({ error: 'Items must be 200 characters or fewer.' });
    const dueDate = req.body?.dueDate ? String(req.body.dueDate) : null;
    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return res.status(400).json({ error: 'Enter a valid due date.' });
    const [positionRow] = await sql`SELECT COALESCE(MAX(position), -1) + 1 AS position FROM items WHERE list_id = ${listId}`;
    const [item] = await sql`INSERT INTO items (list_id, text, done, status, due_date, position) VALUES (${listId}, ${text}, FALSE, 'not_started', ${dueDate}, ${positionRow.position}) RETURNING id, text, done, status, due_date::text AS "dueDate", position`;
    return res.status(201).json(item);
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
