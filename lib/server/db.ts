import 'server-only';
import { Pool, type QueryResultRow } from 'pg';
import { attachDatabasePool } from '@vercel/functions';

/**
 * Postgres (Neon) connection, shared by every request on a server instance.
 * Created lazily so `next build` works even before the database is connected.
 * Tables are created on first use, so there is nothing to run by hand.
 */
let pool: Pool | null = null;
let ready: Promise<void> | null = null;

export function hasDatabase() {
  return !!(process.env.DATABASE_URL || process.env.POSTGRES_URL);
}

function getPool() {
  if (!pool) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    pool = new Pool({ connectionString: url, max: 5 });
    attachDatabasePool(pool); // close idle connections before the instance sleeps
  }
  return pool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_log (
  id bigserial PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  action text NOT NULL,
  detail jsonb
);
`;

async function ensureSchema() {
  if (!ready) ready = getPool().query(SCHEMA).then(() => undefined).catch((e) => { ready = null; throw e; });
  return ready;
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  await ensureSchema();
  const res = await getPool().query<T>(text, params);
  return res.rows;
}

/* ------------------------------------------------------------- settings */

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  if (!hasDatabase()) return fallback;
  const rows = await query<{ value: T }>('SELECT value FROM settings WHERE key = $1', [key]);
  return rows[0] ? { ...fallback, ...rows[0].value } : fallback;
}

export async function getSettingMeta(key: string): Promise<{ updated_at: string } | null> {
  if (!hasDatabase()) return null;
  const rows = await query<{ updated_at: string }>('SELECT updated_at FROM settings WHERE key = $1', [key]);
  return rows[0] ?? null;
}

export async function setSetting<T>(key: string, value: T) {
  await query(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)],
  );
  await query('INSERT INTO admin_log (action, detail) VALUES ($1, $2::jsonb)', [`settings:${key}`, JSON.stringify(value)]);
}
