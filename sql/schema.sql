CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 60),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  text TEXT NOT NULL CHECK (char_length(trim(text)) BETWEEN 1 AND 200),
  done BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'done')),
  due_date DATE,
  position INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE items ADD COLUMN IF NOT EXISTS status TEXT;
UPDATE items SET status = CASE WHEN done THEN 'done' ELSE 'not_started' END WHERE status IS NULL;
ALTER TABLE items ALTER COLUMN status SET DEFAULT 'not_started';
ALTER TABLE items ALTER COLUMN status SET NOT NULL;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'items_status_check'
  ) THEN
    ALTER TABLE items ADD CONSTRAINT items_status_check CHECK (status IN ('not_started', 'in_progress', 'done'));
  END IF;
END $$;
ALTER TABLE items ADD COLUMN IF NOT EXISTS due_date DATE;
ALTER TABLE items ADD COLUMN IF NOT EXISTS position INTEGER;
WITH ranked AS (
  SELECT id, row_number() OVER (PARTITION BY list_id ORDER BY created_at ASC, id ASC) - 1 AS position
  FROM items
)
UPDATE items i SET position = ranked.position
FROM ranked
WHERE i.id = ranked.id AND i.position IS NULL;

CREATE INDEX IF NOT EXISTS lists_user_id_idx ON lists(user_id);
CREATE INDEX IF NOT EXISTS items_list_id_idx ON items(list_id);
CREATE INDEX IF NOT EXISTS items_list_position_idx ON items(list_id, position);
CREATE INDEX IF NOT EXISTS items_status_idx ON items(status);
