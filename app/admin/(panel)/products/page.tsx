import Link from 'next/link';
import { Check, FileSpreadsheet, Plus } from 'lucide-react';
import { getAllProducts } from '@/lib/server/catalog';
import { getStoreRates } from '@/lib/server/rates';
import ProductList from './ProductList';

export const dynamic = 'force-dynamic';

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; imported?: string }> }) {
  const [products, rates, sp] = await Promise.all([getAllProducts(), getStoreRates().catch(() => null), searchParams]);
  const notice = sp.saved ? `Saved ${sp.saved}. The website shows it within a minute.` : sp.deleted ? 'Product deleted.' : sp.imported ? `Imported ${sp.imported} products.` : null;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Products</p>
          <h1 className="font-display mt-2 text-4xl font-light">{products.length} pieces</h1>
          <p className="mt-1 text-sm text-dlv-muted">{products.filter((p) => p.visible).length} shown on the website · prices at today’s rate</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products/import" className="inline-flex h-11 items-center gap-2 rounded-full border border-dlv-ink/20 bg-white px-5 text-sm hover:border-dlv-ink">
            <FileSpreadsheet className="h-4 w-4" /> Import from Excel
          </Link>
          <Link href="/admin/products/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-dlv-ink px-5 text-sm text-dlv-ivory hover:bg-dlv-gold">
            <Plus className="h-4 w-4" /> Add product
          </Link>
        </div>
      </div>
      {notice && <p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-[#e7f0e3] px-4 py-3 text-sm text-[#2f5a28]"><Check className="h-4 w-4" /> {notice}</p>}
      <ProductList products={products} gold24={rates?.gold24 ?? null} />
    </div>
  );
}
