import 'server-only';
import { Pool, type QueryResultRow } from 'pg';
import { attachDatabasePool } from '@vercel/functions';
import { PRODUCTS } from '@/lib/catalog';
import { SEED_INSERT, productParams } from './product-sql';
import { migrate } from './migrations';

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

async function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      const p = getPool();
      await migrate(p);
      const { rows } = await p.query<{ n: string }>('SELECT count(*)::text AS n FROM products');
      // first run: fill the empty products table with the built-in samples
      const off = await p.query(`SELECT 1 FROM settings WHERE key = 'samples_removed'`);
      if (rows[0]?.n === '0' && !off.rowCount) {
        let i = 0;
        for (const s of PRODUCTS) await p.query(SEED_INSERT, productParams({ ...s, render: true }, { sort: i++ * 10 }));
      }
    })().catch((e) => { ready = null; throw e; });
  }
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

/** Run several statements as one unit: all succeed, or none are kept. */
export async function withTransaction<T>(fn: (q: <R extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<R[]>) => Promise<T>): Promise<T> {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const out = await fn(async <R extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) => (await client.query<R>(text, params)).rows);
    await client.query('COMMIT');
    return out;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
