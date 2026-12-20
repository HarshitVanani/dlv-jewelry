import Link from 'next/link';
import { ArrowRight, Check, CircleDashed } from 'lucide-react';
import { getStoreRates } from '@/lib/server/rates';
import { formatINR } from '@/lib/catalog';
import { enquiryCounts, getStoreSettings, listBanners, renderedAt } from '@/lib/server/site';
import { bannerStatus, PLACEHOLDER_WHATSAPP } from '@/lib/site-content';
import { hasDatabase, query } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export default async function Overview() {
  const [r, settings, counts, banners, reviews] = await Promise.all([
    getStoreRates().catch(() => null),
    getStoreSettings().catch(() => null),
    enquiryCounts().catch(() => ({ new: 0, contacted: 0, closed: 0 })),
    listBanners().catch(() => []),
    hasDatabase() ? query<{ n: string }>('SELECT count(*)::text AS n FROM reviews WHERE visible').then((x) => Number(x[0]?.n ?? 0)).catch(() => 0) : Promise.resolve(0),
  ]);
  const now = renderedAt();
  const live = banners.filter((b) => bannerStatus(b, now) === 'live').length;
  const checks: [string, boolean, string][] = [
    ['Database connected', hasDatabase(), ''],
    ['Today’s gold rate set', !!r?.updated, '/admin/rates'],
    ['WhatsApp number set', !!settings && settings.whatsapp !== PLACEHOLDER_WHATSAPP, '/admin/settings'],
    ['Real customer reviews added', reviews > 0, '/admin/reviews'],
    ['Live market feed (optional)', !!process.env.METALS_DEV_API_KEY, ''],
  ];
  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] tracking-[0.35em] uppercase text-dlv-gold">Overview</p>
        <h1 className="font-display mt-2 text-4xl font-light">Good to see you.</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {([
          ['/admin/enquiries', 'New enquiries', String(counts.new), counts.contacted ? `${counts.contacted} waiting on you` : 'Reply from the inbox'],
          ['/admin/banners', 'Banners live', String(live), banners.length ? `${banners.length} in total` : 'None yet'],
          ['/admin/reviews', 'Reviews shown', String(reviews), reviews ? 'On the home page' : 'Placeholders showing'],
        ] as const).map(([href, label, value, sub]) => (
          <Link key={href} href={href} className="group rounded-2xl bg-white p-5 ring-1 ring-black/5 hover:ring-dlv-gold/50 transition">
            <p className="text-[11px] tracking-[0.3em] uppercase text-dlv-muted">{label}</p>
            <p className="font-display mt-1 text-4xl font-light tabular-nums">{value}</p>
            <p className="mt-1 flex items-center justify-between text-xs text-dlv-muted">{sub} <ArrowRight className="h-3.5 w-3.5 text-dlv-gold transition group-hover:translate-x-0.5" /></p>
          </Link>
        ))}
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
          {checks.map(([label, ok, href]) => (
            <li key={label} className="flex items-center gap-3 py-3 text-sm">
              {ok ? <Check className="h-4 w-4 text-[#3d6b35]" /> : <CircleDashed className="h-4 w-4 text-dlv-muted" />}
              <span className={ok ? '' : 'text-dlv-muted'}>{label}</span>
              {!ok && href && <Link href={href} className="ml-auto text-xs text-dlv-gold underline-offset-2 hover:underline">Set up</Link>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
