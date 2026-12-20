import { getStoreRates } from '@/lib/server/rates';
import { GOLD_RATE_24K } from '@/lib/catalog';
import ProductForm from '../ProductForm';

export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  const rates = await getStoreRates().catch(() => null);
  return (
    <div>
      <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Products</p>
      <h1 className="font-display mt-2 text-4xl font-light">Add a product</h1>
      <ProductForm product={null} gold24={rates?.gold24 ?? GOLD_RATE_24K} />
    </div>
  );
}
