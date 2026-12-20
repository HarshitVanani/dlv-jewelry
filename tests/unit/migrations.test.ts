import { describe, expect, it } from 'vitest';
import { MIGRATIONS } from '@/lib/server/migrations';

describe('database migrations', () => {
  it('ids are unique and in order', () => {
    const ids = MIGRATIONS.map((m) => m.id);
    expect(ids).toEqual([...ids].sort((a, b) => a - b));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('every migration can be re-run safely (IF NOT EXISTS)', () => {
    for (const m of MIGRATIONS) for (const stmt of m.sql.match(/CREATE (TABLE|INDEX)[^\n]*/g) ?? []) expect(stmt).toMatch(/IF NOT EXISTS/);
  });
});
