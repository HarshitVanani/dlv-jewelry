import 'server-only';
import { headers } from 'next/headers';
import { hasDatabase, query } from './db';

/**
 * Login rate limit: at most MAX wrong passwords per IP address in WINDOW minutes.
 * Stored in Postgres so it holds across server instances; falls back to memory
 * when there is no database (local development).
 */
export const MAX = 5;
export const WINDOW_MIN = 15;

const memory = new Map<string, number[]>();

export async function clientIp() {
  const h = await headers();
  return (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? 'local').trim().slice(0, 64);
}

/** Minutes until this IP may try again (0 = allowed now). */
export async function lockedFor(ip: string): Promise<number> {
  const since = Date.now() - WINDOW_MIN * 60e3;
  let times: number[];
  if (hasDatabase()) {
    const rows = await query<{ at: string }>('SELECT at FROM login_attempts WHERE ip = $1 AND at > to_timestamp($2 / 1000.0) ORDER BY at', [ip, since]);
    times = rows.map((r) => new Date(r.at).getTime());
  } else {
    times = (memory.get(ip) ?? []).filter((t) => t > since);
  }
  if (times.length < MAX) return 0;
  return Math.max(1, Math.ceil((times[times.length - MAX] + WINDOW_MIN * 60e3 - Date.now()) / 60e3));
}

export async function recordFailure(ip: string) {
  if (hasDatabase()) {
    await query('INSERT INTO login_attempts (ip) VALUES ($1)', [ip]);
    await query(`DELETE FROM login_attempts WHERE at < now() - interval '1 day'`); // keep the table small
  } else {
    memory.set(ip, [...(memory.get(ip) ?? []), Date.now()].slice(-20));
  }
}

export async function clearFailures(ip: string) {
  if (hasDatabase()) await query('DELETE FROM login_attempts WHERE ip = $1', [ip]);
  else memory.delete(ip);
}
