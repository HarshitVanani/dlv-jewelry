'use client';

import { useRates } from '@/lib/rates';
import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import { formatINR, priceOf, renderSrc, type Product } from '@/lib/catalog';
import { useCatalog } from '@/lib/catalog-context';
import PieceViewer from './PieceViewer';

/** Three quick questions → three pieces that fit. */
type Occasion = 'engagement' | 'anniversary' | 'birthday' | 'because';
type Budget = 'under50' | '50to75' | 'any';
type Style = 'classic' | 'statement' | 'minimal' | 'colour';

const Q = [
  { key: 'occasion', title: 'What is the occasion?', options: [
    { id: 'engagement', label: 'Engagement', note: 'The question' },
    { id: 'anniversary', label: 'Anniversary', note: 'Years together' },
    { id: 'birthday', label: 'Birthday', note: 'Their day' },
    { id: 'because', label: 'Just because', note: 'No reason needed' },
  ] },
  { key: 'budget', title: 'Your budget?', options: [
    { id: 'under50', label: 'Under ₹50,000', note: 'Everyday sparkle' },
    { id: '50to75', label: '₹50,000 – 75,000', note: 'A real moment' },
    { id: 'any', label: 'No limit', note: 'Show me the best' },
  ] },
  { key: 'style', title: 'Their style?', options: [
    { id: 'classic', label: 'Classic', note: 'Timeless, round, simple' },
    { id: 'statement', label: 'Statement', note: 'Halos, drops, more sparkle' },
    { id: 'minimal', label: 'Minimal', note: 'Small and clean' },
    { id: 'colour', label: 'A touch of colour', note: 'Emerald or sapphire' },
  ] },
] as const;

const KIND_FIT: Record<Occasion, Partial<Record<Product['kind'], number>>> = {
  engagement: { ring: 5 },
  anniversary: { bracelet: 3, ring: 2, pendant: 2, drops: 1 },
  birthday: { studs: 3, drops: 3, pendant: 3, bracelet: 1 },
  because: { pendant: 3, studs: 3, ring: 1, drops: 1 },
};

function score(p: Product, o: Occasion, b: Budget, s: Style): number {
  let n = (KIND_FIT[o][p.kind] ?? 0) * 2;
  const price = priceOf(p);
  if (b === 'under50') n += price <= 50000 ? 4 : price <= 58000 ? 1 : -6;
  if (b === '50to75') n += price >= 50000 && price <= 75000 ? 4 : price <= 82000 && price >= 45000 ? 1 : -4;
  if (b === 'any') n += Math.min(3, price / 50000);
  const o2 = p.opts ?? {};
  const fancy = !!(o2.halo || o2.pave || o2.sides || o2.flower || p.kind === 'drops' || p.kind === 'bracelet');
  if (s === 'classic') n += (p.shape === 'round' ? 2 : 0) + (!fancy ? 2 : 0);
  if (s === 'statement') n += fancy ? 4 : 0;
  if (s === 'minimal') n += !fancy ? 3 : -2;
  if (s === 'colour') n += o2.centre || o2.accent ? 6 : 0;
  if (p.tag === 'Bestseller') n += 0.5;
  return n;
}

export default function GiftFinder() {
  useRates(); // re-render when live gold rates arrive
  const { products: PRODUCTS } = useCatalog();
  const [answers, setAnswers] = useState<{ occasion?: Occasion; budget?: Budget; style?: Style }>({});
  const [step, setStep] = useState(0);
  const [viewing, setViewing] = useState<Product | null>(null);
  const done = step >= Q.length;

  const picks = useMemo(() => {
    const { occasion, budget, style } = answers;
    if (!occasion || !budget || !style) return [];
    return [...PRODUCTS].map((p) => ({ p, n: score(p, occasion, budget, style) })).sort((a, b) => b.n - a.n).slice(0, 3).map((x) => x.p);
  }, [answers, PRODUCTS]);

  const choose = (key: string, id: string) => {
    setAnswers((a) => ({ ...a, [key]: id }));
    setStep((s) => s + 1);
  };
  const reset = () => { setAnswers({}); setStep(0); };

  return (
    <section id="gift-finder" className="bg-dlv-sand/40 py-20 sm:py-28 px-6 sm:px-10">
      <div className="mx-auto max-w-[1100px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">Gift finder</p>
            <h2 className="font-display mt-4 text-[clamp(38px,5vw,60px)] font-light leading-[1.0]">Not sure what to give?</h2>
            <p className="font-body mt-3 text-dlv-muted">Three quick questions. Three pieces that fit.</p>
          </div>
          {step > 0 && (
            <button type="button" onClick={reset} className="inline-flex items-center gap-2 font-body text-sm text-dlv-muted hover:text-dlv-ink"><RotateCcw className="h-4 w-4" /> Start again</button>
          )}
        </div>

        {/* progress */}
        <div className="mt-8 flex gap-2" aria-hidden="true">
          {Q.map((q, i) => <span key={q.key} className={`h-[3px] flex-1 rounded-full ${i < step ? 'bg-dlv-gold' : 'bg-black/10'}`} />)}
        </div>

        <div className="mt-8 min-h-[300px]">
          <AnimatePresence mode="wait">
            {!done ? (
              <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                <div className="flex items-center gap-3">
                  {step > 0 && <button type="button" aria-label="Back" onClick={() => setStep((s) => s - 1)} className="grid h-10 w-10 place-items-center rounded-full border border-black/10"><ArrowLeft className="h-4 w-4" /></button>}
                  <h3 className="font-display text-[30px] sm:text-[36px] font-light">{Q[step].title}</h3>
                </div>
                <div className={`mt-6 grid gap-3 grid-cols-2 ${Q[step].options.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
                  {Q[step].options.map((o) => {
                    const active = (answers as Record<string, string | undefined>)[Q[step].key] === o.id;
                    return (
                      <button key={o.id} type="button" onClick={() => choose(Q[step].key, o.id)}
                        className={`rounded-2xl border p-5 text-left transition hover:border-dlv-gold hover:bg-white ${active ? 'border-dlv-gold bg-white' : 'border-black/10 bg-white/60'}`}>
                        <span className="block font-display text-[22px] sm:text-[24px] leading-tight">{o.label}</span>
                        <span className="mt-1.5 block font-body text-xs text-dlv-muted">{o.note}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div key="results" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                <h3 className="flex items-center gap-2 font-display text-[30px] sm:text-[36px] font-light"><Sparkles className="h-6 w-6 text-dlv-gold" /> Our picks for you</h3>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {picks.map((p, i) => (
                    <button key={p.id} type="button" onClick={() => setViewing(p)} className="group rounded-2xl bg-white p-4 text-left ring-1 ring-black/5 transition hover:ring-dlv-gold">
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-dlv-silk">
                        {i === 0 && <span className="absolute left-3 top-3 z-10 rounded-full bg-dlv-ink px-3 py-1 font-body text-[10px] tracking-[0.2em] uppercase text-dlv-ivory">Best match</span>}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={renderSrc(p)} alt="" className="h-full w-full object-contain p-4 transition duration-500 group-hover:scale-105" loading="lazy" />
                      </div>
                      <p className="mt-3 font-display text-[22px] leading-tight">{p.name}</p>
                      <p className="mt-1 font-body text-sm text-dlv-muted">{formatINR(priceOf(p))} · <span className="underline underline-offset-4">View &amp; try on</span></p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <PieceViewer product={viewing} onClose={() => setViewing(null)} />
    </section>
  );
}
