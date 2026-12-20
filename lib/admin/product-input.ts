import type { CategoryId, Kind, Metal, Product, Shape, Stone } from '@/lib/catalog';

/**
 * Turns what a shop writes ("18K", "750", "YG", "Bangle", "Gross Wt 3.2 g")
 * into clean product fields, and lists anything that looks wrong.
 * Shared by the product form and the Excel/CSV import (runs in browser and server).
 */

export type Raw = Partial<Record<keyof ProductInput, unknown>>;
export interface ProductInput {
  id: string; name: string; kind: Kind; shape: Shape; metal: Metal; karat: 14 | 18 | 22;
  goldWeight: number; stoneCarat: number; stoneCount: number; stoneValue: number; makingPerGram: number;
  tag?: 'New' | 'Bestseller'; description: string; stock: number | null; visible: boolean;
  halo: boolean; pave: boolean; sides: boolean; flower: boolean; accent?: Stone; centre?: Stone;
}

const s = (v: unknown) => (v == null ? '' : String(v)).trim();
const low = (v: unknown) => s(v).toLowerCase();

/** "3.2 g", "3,20", "₹1,400", "1.5ct" → number (NaN if nothing usable). */
export function num(v: unknown): number {
  if (typeof v === 'number') return v;
  const t = s(v).replace(/₹|rs\.?|inr|gms?|grams?|g\b|ct\b|cts\b|carats?/gi, '').replace(/\s+/g, '');
  if (!t) return NaN;
  // Indian / European formats: "1,40,000" → 140000; "3,20" (decimal comma) → 3.2
  const norm = /^\d{1,3}(,\d{2})*,\d{3}(\.\d+)?$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.');
  const n = Number(norm);
  return Number.isFinite(n) ? n : NaN;
}

export function parseKarat(v: unknown): 14 | 18 | 22 | null {
  const t = low(v).replace(/\s/g, '');
  if (/^(14|14k|14kt|14ct|585|58\.5)$/.test(t) || t.startsWith('14k')) return 14;
  if (/^(18|18k|18kt|18ct|750|75)$/.test(t) || t.startsWith('18k')) return 18;
  if (/^(22|22k|22kt|22ct|916|91\.6)$/.test(t) || t.startsWith('22k')) return 22;
  return null;
}

export function parseMetal(v: unknown): Metal | null {
  const t = low(v);
  if (!t) return null;
  if (/rose|pink|\brg\b|^r$/.test(t)) return 'rose';
  if (/white|\bwg\b|platin|silver colou?r|^w$/.test(t)) return 'white';
  if (/yellow|\byg\b|gold|^y$/.test(t)) return 'yellow';
  return null;
}

/** Map any jewellery type to the closest style the site can show in 3D. */
export function parseKind(v: unknown): { kind: Kind; note?: string } | null {
  const t = low(v);
  if (!t) return null;
  // earrings first: "earring" contains the word "ring"
  if (/stud|\btops?\b/.test(t)) return { kind: 'studs' };
  if (/ear|drop|dangle|jhumk|hoop|bali/.test(t)) return { kind: 'drops', note: /drop|dangle/.test(t) ? undefined : '3D view shows a drop earring' };
  if (/bracelet|tennis|bangle|kada|kangan/.test(t)) return { kind: 'bracelet', note: /bracelet|tennis/.test(t) ? undefined : '3D view shows a tennis bracelet' };
  if (/pendant|necklace|chain|mangal|locket|haar|\bset\b/.test(t)) return { kind: 'pendant', note: /pendant/.test(t) ? undefined : '3D view shows a pendant on a chain' };
  if (/ring|band|solitaire|engagement|anguthi|vinti/.test(t)) return { kind: 'ring' };
  return null;
}

export function parseShape(v: unknown): Shape {
  const t = low(v);
  if (/oval/.test(t)) return 'oval';
  if (/pear|drop|tear/.test(t)) return 'pear';
  if (/emerald|step|baguette/.test(t)) return 'emerald';
  if (/princess|square/.test(t)) return 'princess';
  if (/radiant|cushion/.test(t)) return 'radiant';
  return 'round';
}

export const CATEGORY_OF: Record<Kind, CategoryId> = { ring: 'rings', studs: 'earrings', drops: 'earrings', pendant: 'pendants', bracelet: 'bracelets' };

export function makeId(name: string, kind: Kind) {
  const pre = { ring: 'rg', studs: 'er', drops: 'er', pendant: 'pd', bracelet: 'br' }[kind];
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return `${pre}-${slug || Date.now().toString(36)}`;
}

export function cleanId(v: unknown) {
  return s(v).toUpperCase().replace(/[^A-Z0-9_-]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
}

const yes = (v: unknown) => /^(y|yes|true|1|✓|haan|ha)$/i.test(s(v));

export interface Checked { product?: Product & { visible: boolean }; errors: string[]; warnings: string[] }

/** Validate one product's fields. `existing` keeps photos/flags when updating. */
export function checkProduct(rawIn: Raw, existing?: (Product & { visible?: boolean }) | null, opts: { keepBlanks?: boolean } = {}): Checked {
  const errors: string[] = [], warnings: string[] = [];
  // importing an update: anything left blank keeps its current value (not in the edit form, where blank means blank)
  const raw: Raw = { ...rawIn };
  if (existing && opts.keepBlanks) {
    const keep: [keyof Raw, unknown][] = [['name', existing.name], ['kind', existing.kind], ['karat', existing.karat], ['metal', existing.metal],
      ['shape', existing.shape], ['goldWeight', existing.goldWeight], ['stoneCarat', existing.stoneCarat], ['stoneCount', existing.stoneCount],
      ['stoneValue', existing.stoneValue], ['makingPerGram', existing.makingPerGram], ['tag', existing.tag ?? ''], ['stock', existing.stock ?? '']];
    for (const [k, v] of keep) if (raw[k] == null || s(raw[k]) === '') raw[k] = v;
  }
  const name = s(raw.name);
  if (!name) errors.push('Name is missing');

  const k = parseKind(raw.kind) ?? (existing ? { kind: existing.kind } : null);
  if (!k) errors.push(`Type "${s(raw.kind) || '—'}" not recognised (ring, earrings, pendant, bracelet…)`);
  else if (k.note) warnings.push(k.note);

  const karat = parseKarat(raw.karat) ?? existing?.karat ?? null;
  if (!karat) errors.push(`Karat "${s(raw.karat) || '—'}" not recognised (14KT, 18KT or 22KT)`);

  const metal = parseMetal(raw.metal) ?? existing?.metal ?? 'yellow';
  if (!s(raw.metal) && !existing) warnings.push('Metal colour not given: set to yellow gold');

  const goldWeight = num(raw.goldWeight);
  if (!(goldWeight > 0 && goldWeight < 300)) errors.push(`Gold weight "${s(raw.goldWeight) || '—'}" must be grams, e.g. 2.6`);

  const stoneCarat = s(raw.stoneCarat) ? num(raw.stoneCarat) : 0;
  if (!(stoneCarat >= 0 && stoneCarat < 100)) errors.push(`Diamond carat "${s(raw.stoneCarat)}" looks wrong`);
  const stoneCount = s(raw.stoneCount) ? Math.round(num(raw.stoneCount)) : stoneCarat > 0 ? 1 : 0;
  if (!(stoneCount >= 0 && stoneCount < 5000)) errors.push(`Number of stones "${s(raw.stoneCount)}" looks wrong`);
  const stoneValue = s(raw.stoneValue) ? num(raw.stoneValue) : 0;
  if (!(stoneValue >= 0 && stoneValue < 1e8)) errors.push(`Diamond value "${s(raw.stoneValue)}" looks wrong`);
  if (stoneCarat > 0 && !(stoneValue > 0)) warnings.push('Diamonds listed but no diamond value: price leaves them out');

  const makingPerGram = num(raw.makingPerGram);
  if (!(makingPerGram >= 0 && makingPerGram < 50000)) errors.push(`Making charge "${s(raw.makingPerGram) || '—'}" must be ₹ per gram, e.g. 1400`);

  const stockN = s(raw.stock) ? Math.round(num(raw.stock)) : null;
  if (stockN !== null && !(stockN >= 0)) errors.push(`Stock "${s(raw.stock)}" looks wrong`);

  const tagT = low(raw.tag);
  const tag = /best/.test(tagT) ? 'Bestseller' : /new/.test(tagT) ? 'New' : undefined;

  const id = cleanId(raw.id) || existing?.id || (name && k ? makeId(name, k.kind) : '');

  if (errors.length || !k || !karat) return { errors, warnings };
  const accentT = low(raw.accent), centreT = low(raw.centre);
  // a stock sheet rarely has style columns: read the style from the name / type / description
  // so the 3D view and try-on look like the photo (only for flags the sheet did not set)
  const text = `${name} ${s(raw.kind)} ${s(raw.description)}`.toLowerCase();
  const prevOpts = existing?.opts ?? {};
  const noStyle = !prevOpts.halo && !prevOpts.pave && !prevOpts.sides && !prevOpts.flower && !prevOpts.hoop;
  const guess = noStyle && raw.halo === undefined && raw.pave === undefined && raw.sides === undefined && raw.flower === undefined ? {
    ...(/halo/.test(text) ? { halo: true } : {}),
    ...(/pav[eé]|eternity|micro[- ]?set/.test(text) ? { pave: true } : {}),
    ...(/trilogy|three[- ]stone|side[- ]stones?|shoulder/.test(text) ? { sides: true } : {}),
    ...(/cluster|flower|snowflake|blossom|floral/.test(text) ? { flower: true } : {}),
  } : {};
  const hoop = /hoop|\bbali/.test(text) ? { hoop: true } : {};
  const gem = (t: string) => (/emerald|panna/.test(t) ? 'emerald' : /sapph|neelam|blue/.test(t) ? 'sapphire' : /ruby|manik/.test(t) ? 'ruby' : undefined);
  return {
    errors, warnings,
    product: {
      id: existing?.id ?? id, name, category: CATEGORY_OF[k.kind], kind: k.kind, shape: s(raw.shape) ? parseShape(raw.shape) : existing?.shape ?? 'round',
      metal, karat, goldWeight, stoneCarat, stoneCount, stoneValue, makingPerGram,
      opts: {
        ...(existing?.opts ?? {}),
        ...guess,
        ...hoop,
        ...(raw.halo !== undefined ? { halo: yes(raw.halo) } : {}),
        ...(raw.pave !== undefined ? { pave: yes(raw.pave) } : {}),
        ...(raw.sides !== undefined ? { sides: yes(raw.sides) } : {}),
        ...(raw.flower !== undefined ? { flower: yes(raw.flower) } : {}),
        ...(gem(accentT) ? { accent: gem(accentT) } : {}),
        ...(gem(centreT) ? { centre: gem(centreT) } : {}),
      },
      tag, description: s(raw.description) || existing?.description || '',
      images: existing?.images ?? [], render: existing?.render ?? false, stock: stockN ?? existing?.stock ?? null,
      visible: raw.visible === undefined ? existing?.visible ?? true : yes(raw.visible) || raw.visible === true,
    },
  };
}
