'use client';

import React from 'react';
import { TrendingUp } from 'lucide-react';
import { useRates } from '@/lib/rates';

/**
 * Today's gold & silver rates, sliding continuously. Market rates (IBJA gold,
 * MCX silver) when the API key is set; otherwise clearly marked sample rates.
 * The 24KT figure is for 999 fine gold; lower karats are worked out by purity.
 */
const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export default function RateTicker() {
  const r = useRates();
  const g = r.gold24;
  const s = r.silver ?? 0;
  const items: [string, string, string][] = [
    ['Gold 24KT', inr(g), '/g'],
    ['Gold 22KT', inr((g * 916) / 999), '/g'],
    ['Gold 18KT', inr((g * 750) / 999), '/g'],
    ['Gold 14KT', inr((g * 585) / 999), '/g'],
    ['Silver 999', inr(s), '/g'],
    ['Silver', inr(s * 1000), '/kg'],
  ];
  const updated = r.updated
    ? new Date(r.updated).toLocaleString('en-IN', { hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })
    : null;

  const Row = () => (
    <>
      {items.map(([k, v, u]) => (
        <span key={k} className="flex shrink-0 items-baseline gap-2 px-6 sm:px-8">
          <span className="font-body text-[11px] tracking-[0.22em] uppercase text-white/55">{k}</span>
          <span className="font-display text-[22px] sm:text-[24px] leading-none text-dlv-ivory tabular-nums">{v}</span>
          <span className="font-body text-xs text-white/45">{u}</span>
          <span className="ml-6 sm:ml-8 h-1 w-1 rounded-full bg-dlv-gold/70" aria-hidden="true" />
        </span>
      ))}
    </>
  );

  return (
    <div className="mt-12 overflow-hidden rounded-2xl bg-dlv-ink ring-1 ring-dlv-gold/30 shadow-[0_24px_50px_-30px_rgba(40,25,10,0.6)]" aria-label="Today's gold and silver rates">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3 sm:px-6">
        <p className="flex items-center gap-2 font-body text-[11px] tracking-[0.3em] uppercase text-dlv-gold">
          <span className="relative flex h-2 w-2">
            {r.live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${r.live ? 'bg-emerald-400' : 'bg-white/40'}`} />
          </span>
          {r.live ? 'Live market rates' : 'Sample rates'}
        </p>
        <p className="flex items-center gap-1.5 font-body text-[11px] text-white/45">
          <TrendingUp className="h-3.5 w-3.5" />
          {r.live ? `${updated ? `Updated ${updated} IST · ` : ''}${r.source}` : 'Live rates appear once the rate feed is connected'}
        </p>
      </div>

      {/* sliding rates (pause on hover / touch; still for reduced motion) */}
      <div className="rates-marquee relative py-4 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <div className="rates-track flex w-max">
          <Row /><Row />
        </div>
      </div>

      <p className="border-t border-white/10 px-5 py-2.5 sm:px-6 font-body text-[11px] text-white/40">
        Market rates before GST and making charges. Every price on this site is worked out from the 24KT rate above.
      </p>
    </div>
  );
}
