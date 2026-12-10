import { sql } from '../../lib/db.js';
import { requireUser } from '../../lib/auth.js';

export default async function handler(req, res) {
  const user = await requireUser(req);
  if (!user) return res.status(401).json({ error: 'Not authenticated.' });
  const id = req.query.id;

  if (req.method === 'PATCH') {
    const name = String(req.body?.name || '').trim();
    if (!name) return res.status(400).json({ error: 'A list needs a name.' });
    if (name.length > 60) return res.status(400).json({ error: 'List names must be 60 characters or fewer.' });
    const [list] = await sql`UPDATE lists SET name = ${name}, updated_at = NOW() WHERE id = ${id} AND user_id = ${user.id} RETURNING id, name`;
    if (!list) return res.status(404).json({ error: 'List not found.' });
    return res.status(200).json(list);
  }

  if (req.method === 'DELETE') {
    const [list] = await sql`DELETE FROM lists WHERE id = ${id} AND user_id = ${user.id} RETURNING id`;
    if (!list) return res.status(404).json({ error: 'List not found.' });
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
