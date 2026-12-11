import { sql } from '../../lib/db.js';
import { requireUser } from '../../lib/auth.js';

export default async function handler(req, res) {
  const user = await requireUser(req);
  if (!user) return res.status(401).json({ error: 'Not authenticated.' });
  const id = req.query.id;

  const owns = await sql`
    SELECT i.id FROM items i
    JOIN lists l ON l.id = i.list_id
    WHERE i.id = ${id} AND l.user_id = ${user.id}
  `;
  if (!owns.length) return res.status(404).json({ error: 'Item not found.' });

  if (req.method === 'PATCH') {
    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'text')) {
      const text = String(req.body.text || '').trim();
      if (!text) return res.status(400).json({ error: 'Item text cannot be empty.' });
      if (text.length > 200) return res.status(400).json({ error: 'Items must be 200 characters or fewer.' });
      await sql`UPDATE items SET text = ${text}, updated_at = NOW() WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'dueDate')) {
      const dueDate = req.body.dueDate ? String(req.body.dueDate) : null;
      if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return res.status(400).json({ error: 'Enter a valid due date.' });
      await sql`UPDATE items SET due_date = ${dueDate}, updated_at = NOW() WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'position')) {
      if (!Number.isInteger(req.body.position) || req.body.position < 0) return res.status(400).json({ error: 'Invalid item position.' });
      const [item] = await sql`SELECT list_id FROM items WHERE id = ${id}`;
      if (!item) return res.status(404).json({ error: 'Item not found.' });
      const ordered = await sql`SELECT id FROM items WHERE list_id = ${item.list_id} ORDER BY position ASC NULLS LAST, created_at ASC`;
      const remaining = ordered.filter(row => row.id !== id);
      const target = Math.min(req.body.position, remaining.length);
      remaining.splice(target, 0, { id });
      for (let position = 0; position < remaining.length; position++) {
        await sql`UPDATE items SET position = ${position}, updated_at = NOW() WHERE id = ${remaining[position].id}`;
      }
      return res.status(200).json({ ok: true });
    }

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'status')) {
      const status = req.body.status;
      if (!['not_started', 'in_progress', 'done'].includes(status)) return res.status(400).json({ error: 'Invalid item status.' });
      await sql`UPDATE items SET status = ${status}, done = ${status === 'done'}, updated_at = NOW() WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'done')) {
      if (typeof req.body.done !== 'boolean') return res.status(400).json({ error: 'Done must be true or false.' });
      await sql`UPDATE items SET done = ${req.body.done}, status = ${req.body.done ? 'done' : 'not_started'}, updated_at = NOW() WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Provide text, dueDate, status, position, or done.' });
  }

  if (req.method === 'DELETE') {
    await sql`DELETE FROM items WHERE id = ${id}`;
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
