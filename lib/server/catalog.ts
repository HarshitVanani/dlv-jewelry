import 'server-only';
import { unstable_cache } from 'next/cache';
import { PRODUCTS, type Product } from '@/lib/catalog';
import { hasDatabase, query } from './db';
import { COLUMNS, rowToProduct, type ProductRow } from './product-sql';
export { COLUMNS, rowToProduct, productParams, UPSERT, type ProductRow } from './product-sql';

/**
 * Products live in the database (table `products`). The first time the table is
 * created it is filled with the built-in samples, so the shop never shows empty.
 * The shop reads them through a cache tagged "catalog"; every admin change calls
 * updateTag('catalog') so the website shows it on the next visit.
 */

const SAMPLES: Product[] = PRODUCTS.map((p) => ({ ...p, render: true }));

/** Visible products for the shop, cached (refreshed on every admin change). */
export const getCatalog = unstable_cache(
  async (): Promise<Product[]> => {
    if (!hasDatabase()) return SAMPLES;
    try {
      const rows = await query<ProductRow>(`SELECT ${COLUMNS} FROM products WHERE visible ORDER BY sort, created_at`);
      return rows.map(rowToProduct).map(({ visible: _v, sort: _s, ...p }) => p);
    } catch {
      return SAMPLES; // database unreachable: keep the shop open with samples
    }
  },
  ['catalog-v1'],
  { tags: ['catalog'], revalidate: 600 },
);

/** Every product, hidden ones too (admin only). */
export async function getAllProducts() {
  const rows = await query<ProductRow & { updated_at: string }>(`SELECT ${COLUMNS}, updated_at FROM products ORDER BY sort, created_at`);
  return rows.map((r) => ({ ...rowToProduct(r), updatedAt: r.updated_at }));
}

export async function getProduct(id: string) {
  const rows = await query<ProductRow>(`SELECT ${COLUMNS} FROM products WHERE id = $1`, [id]);
  return rows[0] ? rowToProduct(rows[0]) : null;
}
