import Link from 'next/link';
import { Check, Download, FileSpreadsheet, Plus } from 'lucide-react';
import { getAllProducts } from '@/lib/server/catalog';
import { getStoreRates } from '@/lib/server/rates';
import ProductList from './ProductList';
import SampleControl from './SampleControl';
import { PRODUCTS } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; imported?: string; samples?: string; demo?: string }> }) {
  const [products, rates, sp] = await Promise.all([getAllProducts(), getStoreRates().catch(() => null), searchParams]);
  const notice = sp.demo ? 'This is the read-only demo: nothing was changed.'
    : sp.saved ? `Saved ${sp.saved}. The website shows it within a minute.` : sp.deleted ? 'Product deleted.' : sp.imported ? `Imported ${sp.imported} products.`
    : sp.samples === 'restored' ? 'The 16 sample pieces are back on the website.'
    : sp.samples?.startsWith('removed-') ? `Removed ${sp.samples.slice(8)} sample pieces. Your own products stay as they are.` : null;
  const sampleIds = new Set(PRODUCTS.map((p) => p.id));
  const samplesLeft = products.filter((p) => sampleIds.has(p.id)).length;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Products</p>
          <h1 className="font-display mt-2 text-4xl font-light">{products.length} pieces</h1>
          <p className="mt-1 text-sm text-dlv-muted">{products.filter((p) => p.visible).length} shown on the website · prices at today’s rate</p>
        </div>
        <div className="flex gap-2">
          <a href="/api/admin/export" className="inline-flex h-11 items-center gap-2 rounded-full border border-dlv-ink/20 bg-white px-5 text-sm hover:border-dlv-ink" title="Download every product as Excel. Import it again to restore.">
            <Download className="h-4 w-4" /> Backup
          </a>
          <Link href="/admin/products/import" className="inline-flex h-11 items-center gap-2 rounded-full border border-dlv-ink/20 bg-white px-5 text-sm hover:border-dlv-ink">
            <FileSpreadsheet className="h-4 w-4" /> Import from Excel
          </Link>
          <Link href="/admin/products/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-dlv-ink px-5 text-sm text-dlv-ivory hover:bg-dlv-gold">
            <Plus className="h-4 w-4" /> Add product
          </Link>
        </div>
      </div>
      {notice && <p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-[#e7f0e3] px-4 py-3 text-sm text-[#2f5a28]"><Check className="h-4 w-4" /> {notice}</p>}
      <SampleControl left={samplesLeft} others={products.length - samplesLeft} />
      <ProductList products={products} gold24={rates?.gold24 ?? null} />
    </div>
  );
}
