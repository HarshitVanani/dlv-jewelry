import { notFound } from 'next/navigation';
import { getProduct } from '@/lib/server/catalog';
import { getStoreRates } from '@/lib/server/rates';
import { GOLD_RATE_24K } from '@/lib/catalog';
import ProductForm from '../ProductForm';

export const dynamic = 'force-dynamic';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, rates] = await Promise.all([getProduct(decodeURIComponent(id)), getStoreRates().catch(() => null)]);
  if (!product) notFound();
  return (
    <div>
      <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Products · {product.id}</p>
      <h1 className="font-display mt-2 text-4xl font-light">{product.name}</h1>
      <ProductForm product={product} gold24={rates?.gold24 ?? GOLD_RATE_24K} />
    </div>
  );
}
