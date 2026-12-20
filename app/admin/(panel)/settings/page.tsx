import { getSettingMeta } from '@/lib/server/db';
import { getStoreSettings } from '@/lib/server/site';
import SettingsForm from './SettingsForm';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const [settings, meta] = await Promise.all([getStoreSettings(), getSettingMeta('store')]);
  return (
    <div>
      <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Settings</p>
      <h1 className="font-display mt-2 text-4xl font-light">Store details</h1>
      <p className="mt-2 max-w-2xl text-sm text-dlv-muted">
        Where customers reach you. Every WhatsApp button on the website uses the number here; the address, hours and contact
        details show in the footer and the “Request a callback” section.
        {meta ? ` Last saved ${new Date(meta.updated_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}.` : ' Not saved yet: the website is using placeholder details.'}
      </p>
      <SettingsForm initial={settings} />
    </div>
  );
}
