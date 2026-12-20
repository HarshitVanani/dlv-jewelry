'use server';

import { updateTag } from 'next/cache';
import { logEvent } from '@/lib/server/log';
import { redirect } from 'next/navigation';
import { blockedForDemo, DEMO_MESSAGE } from '@/lib/server/auth';
import { query, withTransaction } from '@/lib/server/db';
import { SEED_INSERT } from '@/lib/server/product-sql';
import { PRODUCTS, type Metal } from '@/lib/catalog';
import { getProduct, productParams, UPSERT } from '@/lib/server/catalog';
import { checkProduct, type Raw } from '@/lib/admin/product-input';
import type { FormState } from './actions';
import { safeImages } from '@/lib/server/photos';

const FIELDS = ['id', 'name', 'kind', 'shape', 'metal', 'karat', 'goldWeight', 'stoneCarat', 'stoneCount', 'stoneValue', 'makingPerGram', 'tag', 'description', 'stock', 'halo', 'pave', 'sides', 'flower', 'accent', 'centre'] as const;

function cleanImages(v: FormDataEntryValue | null): string[] {
  try { return safeImages(JSON.parse(String(v ?? '[]'))); } catch { return []; }
}

export async function saveProduct(_prev: FormState, form: FormData): Promise<FormState> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  const original = String(form.get('originalId') ?? '');
  const existing = original ? await getProduct(original) : null;
  if (original && !existing) return { error: 'This product no longer exists.' };

  const raw: Raw = {};
  for (const f of FIELDS) { const v = form.get(f); if (v !== null) (raw as Record<string, unknown>)[f] = v; }
  for (const f of ['halo', 'pave', 'sides', 'flower'] as const) raw[f] = form.get(f) === 'on' ? 'yes' : 'no';
  raw.visible = form.get('visible') === 'on' ? 'yes' : 'no';

  const res = checkProduct(raw, existing);
  if (!res.product) return { error: res.errors.join(' · ') };
  const p = { ...res.product, images: cleanImages(form.get('images')) };
  // photos in the other metal colours, and the optional try-on cut-out
  let mp: Partial<Record<Metal, string[]>> = {};
  try {
    const raw = JSON.parse(String(form.get('metalPhotos') ?? '{}')) as Record<string, unknown>;
    for (const m of ['yellow', 'rose', 'white'] as Metal[]) { const l = safeImages(Array.isArray(raw[m]) ? raw[m] : []); if (l.length && m !== p.metal) mp[m] = l; }
  } catch { mp = {}; }
  const tryon = safeImages([String(form.get('tryon') ?? '')])[0];
  const { metalPhotos: _mp, tryon: _t, ...restOpts } = p.opts ?? {};
  p.opts = { ...restOpts, ...(Object.keys(mp).length ? { metalPhotos: mp } : {}), ...(tryon ? { tryon } : {}) };

  if (!existing) {
    if (!p.id) return { error: 'Give the product a code (e.g. RG-101).' };
    const clash = await getProduct(p.id);
    if (clash) return { error: `Code ${p.id} is already used by “${clash.name}”. Choose another code.` };
  }
  try {
    const sort = existing ? existing.sort : (await query<{ n: number }>('SELECT COALESCE(MAX(sort), 0) + 10 AS n FROM products'))[0].n;
    await query(UPSERT, productParams(p, { visible: p.visible, sort }));
    await query('INSERT INTO admin_log (action, detail) VALUES ($1, $2::jsonb)', [existing ? 'product:edit' : 'product:add', JSON.stringify({ id: p.id })]);
  } catch (e) {
    console.error(e);
    return { error: 'Could not save. Please try again.' };
  }
  updateTag('catalog');
  logEvent(existing ? 'product.edit' : 'product.add', { id: p.id });
  redirect(`/admin/products?saved=${encodeURIComponent(p.id)}`);
}

export async function setVisible(id: string, visible: boolean): Promise<{ error?: string }> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  await query('UPDATE products SET visible = $2, updated_at = now() WHERE id = $1', [id, visible]);
  await query('INSERT INTO admin_log (action, detail) VALUES ($1, $2::jsonb)', ['product:visible', JSON.stringify({ id, visible })]);
  updateTag('catalog');
  return {};
}

export async function deleteProduct(id: string) {
  if (await blockedForDemo()) redirect('/admin/products?demo=1');
  const p = await getProduct(id);
  if (!p) return;
  await query('DELETE FROM products WHERE id = $1', [id]);
  await query('INSERT INTO admin_log (action, detail) VALUES ($1, $2::jsonb)', ['product:delete', JSON.stringify(p)]);
  updateTag('catalog');
  logEvent('product.delete', { id });
  redirect('/admin/products?deleted=1');
}

const SAMPLE_IDS = PRODUCTS.map((p) => p.id);

/** Delete the built-in sample pieces from the shop (they can be brought back). */
export async function removeSamples() {
  if (await blockedForDemo()) redirect('/admin/products?demo=1');
  const gone = await withTransaction(async (q) => {
    const del = await q<{ id: string }>('DELETE FROM products WHERE id = ANY($1::text[]) RETURNING id', [SAMPLE_IDS]);
    await q(`INSERT INTO settings (key, value) VALUES ('samples_removed', 'true'::jsonb)
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`);
    await q('INSERT INTO admin_log (action, detail) VALUES ($1, $2::jsonb)', ['samples:remove', JSON.stringify(del.map((r) => r.id))]);
    return del.length;
  });
  updateTag('catalog');
  redirect(`/admin/products?samples=removed-${gone}`);
}

/** Put the built-in sample pieces back, after the imported ones. */
export async function restoreSamples() {
  if (await blockedForDemo()) redirect('/admin/products?demo=1');
  await withTransaction(async (q) => {
    let i = 0;
    for (const s of PRODUCTS) await q(SEED_INSERT, productParams({ ...s, render: true }, { sort: 1000 + i++ * 10 }));
    await q(`DELETE FROM settings WHERE key = 'samples_removed'`);
    await q('INSERT INTO admin_log (action, detail) VALUES ($1, $2::jsonb)', ['samples:restore', '[]']);
  });
  updateTag('catalog');
  redirect('/admin/products?samples=restored');
}
