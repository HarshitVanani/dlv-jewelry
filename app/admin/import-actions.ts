'use server';

import { updateTag } from 'next/cache';
import { logEvent } from '@/lib/server/log';
import { blockedForDemo, DEMO_MESSAGE, requireAdmin } from '@/lib/server/auth';
import { query, withTransaction } from '@/lib/server/db';
import { COLUMNS, productParams, rowToProduct, UPSERT, type ProductRow } from '@/lib/server/catalog';
import { safeImages } from '@/lib/server/photos';
import type { Metal } from '@/lib/catalog';
import { checkProduct, cleanId, makeId, type Raw } from '@/lib/admin/product-input';

export interface ImportRow { raw: Raw; images: string[]; metalImages?: Partial<Record<Metal, string[]>> }
export interface ImportResult { ok: boolean; error?: string; importId?: number; created: number; updated: number; skipped: { row: number; reason: string }[] }

const MAX_ROWS = 1000;

/** Save checked rows from a spreadsheet: new codes are added, existing codes updated. All or nothing. */
export async function commitImport(fileName: string, rows: ImportRow[], replacePhotos: boolean): Promise<ImportResult> {
  if (await blockedForDemo()) return { ok: false, error: DEMO_MESSAGE, created: 0, updated: 0, skipped: [] };
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, error: 'Nothing to import.', created: 0, updated: 0, skipped: [] };
  if (rows.length > MAX_ROWS) return { ok: false, error: `Up to ${MAX_ROWS} rows at a time, please split the file.`, created: 0, updated: 0, skipped: [] };

  try {
    const result = await withTransaction(async (q) => {
      const skipped: ImportResult['skipped'] = [];
      const created: string[] = [];
      const previous: ProductRow[] = [];
      const seen = new Set<string>();
      let sort = Number((await q<{ n: number }>('SELECT COALESCE(MAX(sort), 0) AS n FROM products'))[0].n);

      for (let i = 0; i < rows.length; i++) {
        const { raw, images } = rows[i];
        const wanted = cleanId(raw.id);
        const existingRow = wanted ? (await q<ProductRow>(`SELECT ${COLUMNS} FROM products WHERE upper(id) = $1`, [wanted]))[0] : undefined;
        const existing = existingRow ? rowToProduct(existingRow) : null;
        const res = checkProduct(raw, existing, { keepBlanks: true });
        if (!res.product) { skipped.push({ row: i + 1, reason: res.errors.join(' · ') }); continue; }
        const p = res.product;
        if (!existing && !wanted) {
          // no code in the sheet: make one from the name, never clashing
          let id = makeId(p.name, p.kind).toUpperCase(), n = 2;
          while (seen.has(id) || (await q('SELECT 1 FROM products WHERE upper(id) = $1', [id])).length) id = `${makeId(p.name, p.kind).toUpperCase()}-${n++}`;
          p.id = id;
        }
        if (seen.has(p.id.toUpperCase())) { skipped.push({ row: i + 1, reason: `Code ${p.id} appears twice in the file` }); continue; }
        seen.add(p.id.toUpperCase());

        const newPhotos = safeImages(images);
        p.images = newPhotos.length ? (replacePhotos ? newPhotos : [...(existing?.images ?? []), ...newPhotos].filter((u, k, a) => a.indexOf(u) === k).slice(0, 12)) : existing?.images ?? [];
        // photos of the piece in the other metal colours (RG-101-rose.jpg …)
        const mp: Partial<Record<Metal, string[]>> = { ...(p.opts?.metalPhotos ?? {}) };
        for (const m of ['yellow', 'rose', 'white'] as Metal[]) {
          const add = safeImages(rows[i].metalImages?.[m] ?? []);
          if (!add.length || m === p.metal) continue;
          mp[m] = replacePhotos ? add : [...(mp[m] ?? []), ...add].filter((u, k, a) => a.indexOf(u) === k).slice(0, 12);
        }
        p.opts = { ...(p.opts ?? {}), ...(Object.keys(mp).length ? { metalPhotos: mp } : {}) };
        if (existingRow) previous.push(existingRow); else created.push(p.id);
        await q(UPSERT, productParams(p, { visible: p.visible, sort: existing ? existing.sort : (sort += 10) }));
      }
      const ins = await q<{ id: number }>('INSERT INTO imports (file_name, created_ids, previous_rows) VALUES ($1, $2::jsonb, $3::jsonb) RETURNING id',
        [String(fileName).slice(0, 200), JSON.stringify(created), JSON.stringify(previous)]);
      await q('INSERT INTO admin_log (action, detail) VALUES ($1, $2::jsonb)', ['import', JSON.stringify({ importId: ins[0].id, created: created.length, updated: previous.length })]);
      return { importId: Number(ins[0].id), created: created.length, updated: previous.length, skipped };
    });
    updateTag('catalog');
    logEvent('import', { file: String(fileName).slice(0, 80), created: result.created, updated: result.updated, skipped: result.skipped.length });
    return { ok: true, ...result };
  } catch (e) {
    console.error('import failed', e);
    return { ok: false, error: 'The import could not be saved, nothing was changed. Please try again.', created: 0, updated: 0, skipped: [] };
  }
}

/** Put everything back as it was before an import. */
export async function undoImport(importId: number): Promise<{ ok: boolean; error?: string }> {
  if (await blockedForDemo()) return { ok: false, error: DEMO_MESSAGE };
  try {
    await withTransaction(async (q) => {
      const rec = (await q<{ created_ids: string[]; previous_rows: ProductRow[]; undone_at: string | null }>('SELECT created_ids, previous_rows, undone_at FROM imports WHERE id = $1 FOR UPDATE', [importId]))[0];
      if (!rec) throw new Error('not found');
      if (rec.undone_at) return;
      if (rec.created_ids.length) await q('DELETE FROM products WHERE id = ANY($1::text[])', [rec.created_ids]);
      for (const r of rec.previous_rows) {
        const p = rowToProduct(r);
        await q(UPSERT, productParams(p, { visible: p.visible, sort: p.sort }));
      }
      await q('UPDATE imports SET undone_at = now() WHERE id = $1', [importId]);
      await q('INSERT INTO admin_log (action, detail) VALUES ($1, $2::jsonb)', ['import:undo', JSON.stringify({ importId })]);
    });
  } catch (e) {
    console.error('undo failed', e);
    return { ok: false, error: 'Could not undo this import.' };
  }
  updateTag('catalog');
  return { ok: true };
}

export interface ImportRecord { id: number; at: string; file_name: string; created: number; updated: number; undone_at: string | null }

export async function recentImports(): Promise<ImportRecord[]> {
  await requireAdmin();
  return query<ImportRecord>(`SELECT id, at, file_name, jsonb_array_length(created_ids) AS created, jsonb_array_length(previous_rows) AS updated, undone_at
    FROM imports ORDER BY id DESC LIMIT 8`);
}
