import type { Product } from '@/lib/catalog';

/** How a product is stored in the database (table \`products\`) and read back. */
export interface ProductRow {
  id: string; name: string; category: string; kind: string; shape: string; metal: string; karat: number;
  gold_weight: string | number; stone_carat: string | number; stone_count: number; stone_value: string | number;
  making_per_gram: string | number; opts: Product['opts']; tag: string | null; description: string;
  images: string[]; render: boolean; stock: number | null; visible: boolean; sort: number;
  created_at?: string; updated_at?: string;
}

export const COLUMNS = 'id, name, category, kind, shape, metal, karat, gold_weight, stone_carat, stone_count, stone_value, making_per_gram, opts, tag, description, images, render, stock, visible, sort';

export function rowToProduct(r: ProductRow): Product & { visible: boolean; sort: number } {
  return {
    id: r.id, name: r.name, category: r.category as Product['category'], kind: r.kind as Product['kind'],
    shape: r.shape as Product['shape'], metal: r.metal as Product['metal'], karat: Number(r.karat) as Product['karat'],
    goldWeight: Number(r.gold_weight), stoneCarat: Number(r.stone_carat), stoneCount: Number(r.stone_count),
    stoneValue: Number(r.stone_value), makingPerGram: Number(r.making_per_gram), opts: r.opts ?? {},
    tag: (r.tag as Product['tag']) ?? undefined, description: r.description ?? '', images: r.images ?? [],
    render: !!r.render, stock: r.stock, visible: r.visible, sort: r.sort,
  };
}

export function productParams(p: Product, extra: { visible?: boolean; sort?: number } = {}) {
  return [
    p.id, p.name, p.category, p.kind, p.shape, p.metal, p.karat, p.goldWeight, p.stoneCarat, p.stoneCount,
    p.stoneValue, p.makingPerGram, JSON.stringify(p.opts ?? {}), p.tag ?? null, p.description ?? '',
    JSON.stringify(p.images ?? []), !!p.render, p.stock ?? null, extra.visible ?? true, extra.sort ?? 0,
  ];
}

export const UPSERT = `INSERT INTO products (${COLUMNS}, updated_at)
  VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16::jsonb,$17,$18,$19,$20, now())
  ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, category=EXCLUDED.category, kind=EXCLUDED.kind, shape=EXCLUDED.shape,
    metal=EXCLUDED.metal, karat=EXCLUDED.karat, gold_weight=EXCLUDED.gold_weight, stone_carat=EXCLUDED.stone_carat,
    stone_count=EXCLUDED.stone_count, stone_value=EXCLUDED.stone_value, making_per_gram=EXCLUDED.making_per_gram,
    opts=EXCLUDED.opts, tag=EXCLUDED.tag, description=EXCLUDED.description, images=EXCLUDED.images, render=EXCLUDED.render,
    stock=EXCLUDED.stock, visible=EXCLUDED.visible, sort=EXCLUDED.sort, updated_at=now()`;


export const SEED_INSERT = `INSERT INTO products (${COLUMNS}, updated_at)
  VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16::jsonb,$17,$18,$19,$20, now())
  ON CONFLICT (id) DO NOTHING`;
