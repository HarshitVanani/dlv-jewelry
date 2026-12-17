import Link from 'next/link';
import { ArrowRight, Check, CircleDashed } from 'lucide-react';
import { getStoreRates } from '@/lib/server/rates';
import { formatINR } from '@/lib/catalog';
import { WHATSAPP } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function Overview() {
  const r = await getStoreRates().catch(() => null);
  const checks: [string, boolean, string][] = [
    ['Database connected', true, ''],
    ['Today’s gold rate set', !!r?.updated, '/admin/rates'],
    ['WhatsApp number set', WHATSAPP !== '910000000000', ''],
    ['Live market feed (optional)', !!process.env.METALS_DEV_API_KEY, ''],
  ];
  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Overview</p>
        <h1 className="font-display mt-2 text-4xl font-light">Good to see you.</h1>
      </div>

      <Link href="/admin/rates" className="group block rounded-2xl bg-white p-6 ring-1 ring-black/5 shadow-sm hover:ring-dlv-gold/50 transition">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.3em] uppercase text-dlv-muted">Today’s 24KT rate</p>
            <p className="font-display mt-2 text-5xl font-light tabular-nums">{r ? formatINR(r.gold24) : '—'}<span className="ml-1 font-body text-base text-dlv-muted">/g</span></p>
            <p className="mt-2 text-sm text-dlv-muted">
              Silver {r ? formatINR(r.silver) : '—'}/g · {r?.mode === 'auto' ? 'Market rate + store premium' : 'Set by hand'}
              {r?.updated ? ` · updated ${new Date(r.updated).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : ''}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-sm text-dlv-gold">Update <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
        </div>
      </Link>

      <div className="rounded-2xl bg-white p-6 ring-1 ring-black/5">
        <p className="font-display text-2xl">Before going live</p>
        <ul className="mt-4 divide-y divide-black/5">
          {checks.map(([label, ok]) => (
            <li key={label} className="flex items-center gap-3 py-3 text-sm">
              {ok ? <Check className="h-4 w-4 text-[#3d6b35]" /> : <CircleDashed className="h-4 w-4 text-dlv-muted" />}
              <span className={ok ? '' : 'text-dlv-muted'}>{label}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-dlv-muted">Products, banners, reviews, enquiries and settings are being added to this panel next.</p>
      </div>
    </div>
  );
}
