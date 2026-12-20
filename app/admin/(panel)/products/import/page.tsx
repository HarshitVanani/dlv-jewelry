import { getStoreRates } from '@/lib/server/rates';
import { getAllProducts } from '@/lib/server/catalog';
import { GOLD_RATE_24K } from '@/lib/catalog';
import { recentImports } from '../../../import-actions';
import ImportWizard from './ImportWizard';

export const dynamic = 'force-dynamic';

export default async function ImportPage() {
  const [rates, history, products] = await Promise.all([getStoreRates().catch(() => null), recentImports(), getAllProducts()]);
  return (
    <div>
      <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Products · Import</p>
      <h1 className="font-display mt-2 text-4xl font-light">Import from Excel</h1>
      <p className="mt-2 max-w-2xl text-sm text-dlv-muted">
        Upload your stock sheet and the photos. Nothing changes on the website until you check the preview and press Import, and any import can be undone.
      </p>
      <ImportWizard gold24={rates?.gold24 ?? GOLD_RATE_24K} history={history} existingProducts={products} />
    </div>
  );
}
