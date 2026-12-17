import { getSetting, getSettingMeta } from '@/lib/server/db';
import { DEFAULT_RATES, getMarket, type RateSettings } from '@/lib/server/rates';
import RatesForm from './RatesForm';

export const dynamic = 'force-dynamic';

export default async function RatesPage() {
  const [settings, meta, market] = await Promise.all([
    getSetting<RateSettings>('rates', DEFAULT_RATES),
    getSettingMeta('rates'),
    getMarket(),
  ]);
  return (
    <div>
      <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Gold rate</p>
      <h1 className="font-display mt-2 text-4xl font-light">Today’s rate</h1>
      <p className="mt-2 max-w-2xl text-sm text-dlv-muted">
        Every price on the website is worked out from the 24KT rate here: gold value, then making charges and stones, then GST.
        {meta ? ` Last saved ${new Date(meta.updated_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}.` : ' Not saved yet: the website is using sample rates.'}
      </p>
      <RatesForm initial={settings} market={market} feedConfigured={!!process.env.METALS_DEV_API_KEY} />
    </div>
  );
}
