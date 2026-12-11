import { sql } from '../lib/db.js';
import { requireUser } from '../lib/auth.js';

export default async function handler(req, res) {
  const user = await requireUser(req);
  if (!user) return res.status(401).json({ error: 'Not authenticated.' });

  if (req.method === 'GET') {
    const lists = await sql`
      SELECT l.id, l.name,
        COUNT(i.id) FILTER (WHERE i.status <> 'done')::int AS "openCount",
        COUNT(i.id) FILTER (WHERE i.status = 'not_started')::int AS "notStartedCount",
        COUNT(i.id) FILTER (WHERE i.status = 'in_progress')::int AS "inProgressCount",
        COUNT(i.id) FILTER (WHERE i.status = 'done')::int AS "doneCount"
      FROM lists l
      LEFT JOIN items i ON i.list_id = l.id
      WHERE l.user_id = ${user.id}
      GROUP BY l.id
      ORDER BY l.created_at DESC
    `;
    return res.status(200).json(lists);
  }

  if (req.method === 'POST') {
    const name = String(req.body?.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Enter a name for your list.' });
    if (name.length > 60) return res.status(400).json({ error: 'List names must be 60 characters or fewer.' });
    const [list] = await sql`INSERT INTO lists (user_id, name) VALUES (${user.id}, ${name}) RETURNING id, name`;
    return res.status(201).json({ ...list, openCount: 0 });
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
