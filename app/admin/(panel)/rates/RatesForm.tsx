'use client';

import { useActionState, useMemo, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { formatINR, priceOf } from '@/lib/catalog';
import { useCatalog } from '@/lib/catalog-context';
import { saveRates, type FormState } from '../../actions';
import type { Market, RateSettings } from '@/lib/server/rates';

const KARATS: [string, number][] = [['22KT', 916], ['18KT', 750], ['14KT', 585]];

export default function RatesForm({ initial, market, feedConfigured }: { initial: RateSettings; market: Market | null; feedConfigured: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveRates, null);
  const { products: PRODUCTS } = useCatalog();
  const [mode, setMode] = useState<RateSettings['mode']>(initial.mode);
  const [gold, setGold] = useState(String(initial.manualGold24));
  const [silver, setSilver] = useState(String(initial.manualSilver));
  const [pGold, setPGold] = useState(String(initial.premiumGold));
  const [pSilver, setPSilver] = useState(String(initial.premiumSilver));

  const n = (v: string) => Number(v.replace(/[,₹\s]/g, '')) || 0;
  const autoOk = mode === 'auto' && !!market;
  const gold24 = autoOk ? market!.gold24 + n(pGold) : n(gold);
  const silverG = autoOk ? (market!.silver ?? n(silver)) + n(pSilver) : n(silver);

  // three sample products, to show what customers will see
  const samples = useMemo(() => [PRODUCTS[0], PRODUCTS.find((p) => p.kind === 'studs'), PRODUCTS.find((p) => p.kind === 'bracelet')].filter(Boolean).slice(0, 3), [PRODUCTS]);

  const field = 'mt-1.5 h-12 w-full rounded-lg border border-black/15 bg-white px-4 text-lg tabular-nums';

  return (
    <form action={action} className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        {/* mode */}
        <fieldset className="rounded-2xl bg-white p-6 ring-1 ring-black/5">
          <legend className="sr-only">How the rate is set</legend>
          <p className="font-display text-2xl">How should the rate be set?</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {([['manual', 'I type it each day', 'Your own board rate, exactly as you bill in the shop.'], ['auto', 'Market rate + my premium', feedConfigured ? 'IBJA gold and MCX silver, updated automatically, plus your margin per gram.' : 'Needs the market feed key (METALS_DEV_API_KEY) in Vercel first.']] as const).map(([id, t, d]) => (
              <label key={id} className={`cursor-pointer rounded-xl border p-4 transition ${mode === id ? 'border-dlv-gold bg-dlv-gold/5' : 'border-black/10'} ${id === 'auto' && !feedConfigured ? 'opacity-60' : ''}`}>
                <input type="radio" name="mode" value={id} checked={mode === id} disabled={id === 'auto' && !feedConfigured} onChange={() => setMode(id)} className="sr-only" />
                <span className="flex items-center gap-2 font-medium">{mode === id && <Check className="h-4 w-4 text-dlv-gold" />}{t}</span>
                <span className="mt-1 block text-xs leading-relaxed text-dlv-muted">{d}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* manual rates (also the fallback if the market feed is down) */}
        <div className="rounded-2xl bg-white p-6 ring-1 ring-black/5">
          <p className="font-display text-2xl">{mode === 'manual' ? 'Today’s rate' : 'Back-up rate'}</p>
          {mode === 'auto' && <p className="mt-1 text-xs text-dlv-muted">Used only if the market feed is unavailable.</p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">Gold 24KT (999), ₹ per gram
              <input name="manualGold24" inputMode="decimal" value={gold} onChange={(e) => setGold(e.target.value)} className={field} required />
            </label>
            <label className="block text-sm">Silver (999), ₹ per gram
              <input name="manualSilver" inputMode="decimal" value={silver} onChange={(e) => setSilver(e.target.value)} className={field} required />
            </label>
          </div>
        </div>

        {/* auto: premium */}
        <div className={`rounded-2xl bg-white p-6 ring-1 ring-black/5 ${mode === 'auto' ? '' : 'hidden'}`}>
          <p className="font-display text-2xl">Your premium</p>
          <p className="mt-1 text-xs text-dlv-muted">
            Market now: {market ? `${formatINR(market.gold24)}/g gold · ${market.silver ? formatINR(market.silver) : '—'}/g silver (${market.source})` : 'not available right now'}.
            Add or subtract per gram to match your board rate.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">Gold premium, ₹ per gram
              <input name="premiumGold" inputMode="decimal" value={pGold} onChange={(e) => setPGold(e.target.value)} className={field} />
            </label>
            <label className="block text-sm">Silver premium, ₹ per gram
              <input name="premiumSilver" inputMode="decimal" value={pSilver} onChange={(e) => setPSilver(e.target.value)} className={field} />
            </label>
          </div>
        </div>
        {mode === 'manual' && <><input type="hidden" name="premiumGold" value={pGold} /><input type="hidden" name="premiumSilver" value={pSilver} /></>}

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={pending}
            className="inline-flex h-12 items-center gap-2 bg-dlv-ink px-8 text-[13px] tracking-[0.18em] uppercase text-dlv-ivory hover:bg-dlv-gold transition disabled:opacity-60">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Save rate
          </button>
          {state?.error && <p role="alert" className="text-sm text-[#a3392b]">{state.error}</p>}
          {state?.ok && <p role="status" className="flex items-center gap-1.5 text-sm text-[#3d6b35]"><Check className="h-4 w-4" /> {state.message}</p>}
        </div>
      </div>

      {/* preview */}
      <aside className="h-fit rounded-2xl bg-dlv-ink p-6 text-dlv-ivory lg:sticky lg:top-32">
        <p className="text-[11px] tracking-[0.3em] uppercase text-dlv-champagne">Customers will see</p>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-white/60">Gold 24KT</dt><dd className="tabular-nums">{formatINR(Math.round(gold24))}/g</dd></div>
          {KARATS.map(([k, p]) => <div key={k} className="flex justify-between"><dt className="text-white/60">Gold {k}</dt><dd className="tabular-nums">{formatINR(Math.round((gold24 * p) / 999))}/g</dd></div>)}
          <div className="flex justify-between"><dt className="text-white/60">Silver</dt><dd className="tabular-nums">{formatINR(Math.round(silverG))}/g</dd></div>
        </dl>
        <p className="mt-6 text-[11px] tracking-[0.3em] uppercase text-dlv-champagne">Example prices</p>
        <ul className="mt-3 space-y-2 text-sm">
          {samples.map((p) => p && (
            <li key={p.id} className="flex justify-between gap-3">
              <span className="text-white/70 truncate">{p.name}</span>
              <span className="tabular-nums shrink-0">{formatINR(priceOf(p, gold24 || 1))}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[11px] leading-relaxed text-white/40">Incl. making, stones and 3% GST.</p>
      </aside>
    </form>
  );
}
