import 'server-only';
import type { Pool } from 'pg';

/**
 * Versioned database migrations. Each one runs once, in order, inside a
 * transaction, and is recorded in schema_migrations. A Postgres advisory lock
 * makes sure two server instances starting together don't both run them.
 * To change the schema: add a new entry at the end. Never edit one that has shipped.
 */
export const MIGRATIONS: { id: number; name: string; sql: string }[] = [
  {
    id: 1,
    name: 'initial tables',
    sql: `CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL,
  kind text NOT NULL,
  shape text NOT NULL DEFAULT 'round',
  metal text NOT NULL DEFAULT 'yellow',
  karat int NOT NULL DEFAULT 18,
  gold_weight numeric NOT NULL DEFAULT 0,
  stone_carat numeric NOT NULL DEFAULT 0,
  stone_count int NOT NULL DEFAULT 0,
  stone_value numeric NOT NULL DEFAULT 0,
  making_per_gram numeric NOT NULL DEFAULT 0,
  opts jsonb NOT NULL DEFAULT '{}'::jsonb,
  tag text,
  description text NOT NULL DEFAULT '',
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  render boolean NOT NULL DEFAULT false,
  stock int,
  visible boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS imports (
  id bigserial PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  file_name text,
  created_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  previous_rows jsonb NOT NULL DEFAULT '[]'::jsonb,
  undone_at timestamptz
);
CREATE TABLE IF NOT EXISTS admin_log (
  id bigserial PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  action text NOT NULL,
  detail jsonb
);`,
  },
  {
    id: 2,
    name: 'login attempts (rate limit)',
    sql: `CREATE TABLE IF NOT EXISTS login_attempts (
  id bigserial PRIMARY KEY,
  ip text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_attempts_ip_at ON login_attempts (ip, at);`,
  },
  {
    id: 3,
    name: 'banners, reviews, enquiries',
    sql: `CREATE TABLE IF NOT EXISTS banners (
  id bigserial PRIMARY KEY,
  kind text NOT NULL DEFAULT 'bar',
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  cta_label text NOT NULL DEFAULT '',
  cta_href text NOT NULL DEFAULT '',
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS reviews (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL DEFAULT '',
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text text NOT NULL,
  piece text NOT NULL DEFAULT '',
  reviewed_on text NOT NULL,
  source text NOT NULL DEFAULT 'Google',
  visible boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS enquiries (
  id bigserial PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  source text NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  product_id text NOT NULL DEFAULT '',
  details text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new',
  note text NOT NULL DEFAULT '',
  ip_hash text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS enquiries_status_at ON enquiries (status, at DESC);
CREATE INDEX IF NOT EXISTS enquiries_ip_at ON enquiries (ip_hash, at);`,
  },
];

export async function migrate(pool: Pool) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query('SELECT pg_advisory_xact_lock(724501)'); // one migrator at a time
    await c.query('CREATE TABLE IF NOT EXISTS schema_migrations (id int PRIMARY KEY, name text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())');
    const done = new Set((await c.query<{ id: number }>('SELECT id FROM schema_migrations')).rows.map((r) => Number(r.id)));
    for (const m of MIGRATIONS) {
      if (done.has(m.id)) continue;
      await c.query(m.sql);
      await c.query('INSERT INTO schema_migrations (id, name) VALUES ($1, $2)', [m.id, m.name]);
    }
    await c.query('COMMIT');
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
