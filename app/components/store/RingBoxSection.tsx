'use client';

import { useRates } from '@/lib/rates';
import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import RingBoxCanvas, { type RingBoxHandle } from './RingBoxCanvas';
import { useBag } from './BagContext';
import { formatINR, HERO_PICKS, METAL_LABEL, priceOf, type Metal, type Product } from '@/lib/catalog';
import { useCatalog } from '@/lib/catalog-context';

const KICKERS = ['Bestseller · Bridal', 'New in · Everyday luxury', 'The trilogy · Past, present, future'];

/** The three rings in the box: the usual picks, topped up with other rings if any were removed. */
function pickSlides(products: Product[], byId: (id: string) => Product | undefined) {
  const picks = HERO_PICKS.map((id) => byId(id)).filter((p): p is Product => !!p);
  for (const p of products) if (picks.length < 3 && p.kind === 'ring' && !picks.includes(p)) picks.push(p);
  return picks.map((p, k) => ({ id: p.id, p, kicker: KICKERS[k] ?? 'From the collection' }));
}

const SWATCH: Record<Metal, string> = { yellow: '#e2b65e', rose: '#e6a088', white: '#d9dbe0' };

export default function RingBoxSection() {
  useRates(); // re-render when live gold rates arrive
  const { products, byId } = useCatalog();
  const SLIDES = useMemo(() => pickSlides(products, byId), [products, byId]);
  const [i, setI] = useState(0);
  const [metal, setMetal] = useState<Metal>(SLIDES[0]?.p.metal ?? 'yellow');
  const [isOpen, setIsOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const box = useRef<RingBoxHandle>(null);
  const { add } = useBag();
  const cur = SLIDES[Math.min(i, SLIDES.length - 1)];
  const p = cur?.p;

  const go = (d: number) => {
    const n = (i + d + SLIDES.length) % SLIDES.length;
    setI(n);
    setMetal(SLIDES[n].p.metal);
    setAdded(false);
  };

  if (!p) return null; // no rings in the shop right now

  return (
    <section id="ring-box" className="relative bg-[#ece2d3] text-dlv-ink overflow-hidden grain scroll-mt-20">
      <div className="relative mx-auto max-w-[1440px] grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center min-h-[100svh]">
        {/* 3D stage */}
        <div className="order-1 lg:order-2 relative h-[58svh] sm:h-[64svh] lg:h-[100svh] [mask-image:radial-gradient(80%_75%_at_50%_50%,#000_62%,transparent_100%)]">
          <RingBoxCanvas ref={box} product={p} metal={metal} className="h-full w-full" onOpenChange={setIsOpen} />
        </div>
        <button
          type="button"
          onClick={() => box.current?.toggle()}
          className="order-2 lg:hidden -mt-8 mx-auto relative z-10 font-body text-[11px] tracking-[0.3em] uppercase text-dlv-gold px-4 py-2"
        >
          {isOpen ? 'Drag to turn · tap to close' : 'Tap to open the box'}
        </button>

        {/* copy */}
        <div className="order-3 lg:order-1 relative z-10 px-6 sm:px-10 lg:pl-16 xl:pl-24 pb-14 lg:pb-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="font-body text-[11px] tracking-[0.38em] uppercase text-dlv-gold">{cur?.kicker}</p>
              <h2 className="font-display mt-4 text-[clamp(42px,5.6vw,78px)] font-light leading-[1.0]">
                {p.name.split(' ').slice(0, -1).join(' ')}{' '}
                <em className="text-dlv-gold">{p.name.split(' ').slice(-1)}</em>
              </h2>
              <p className="font-body mt-5 max-w-md text-[17px] leading-relaxed text-dlv-muted">{p.description}</p>
              <p className="font-body mt-4 text-[13px] tracking-wide text-dlv-muted">
                {p.karat}KT · {p.stoneCount} lab-grown {p.stoneCount > 1 ? 'diamonds' : 'diamond'} · {p.stoneCarat.toFixed(2)} ct total
              </p>

              <div className="mt-7 flex flex-wrap items-end gap-x-6 gap-y-3">
                <p className="font-display text-[42px] font-light">{formatINR(priceOf(p))}</p>
                <p className="font-body text-sm text-dlv-muted pb-1">incl. GST, at today’s gold rate</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2" role="radiogroup" aria-label="Metal colour">
                {(Object.keys(METAL_LABEL) as Metal[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={metal === m}
                    onClick={() => setMetal(m)}
                    className={`flex items-center gap-2 h-11 px-4 rounded-full border font-body text-sm transition ${metal === m ? 'border-dlv-gold bg-white/60' : 'border-dlv-ink/15 hover:border-dlv-ink/35'}`}
                  >
                    <span className="h-4 w-4 rounded-full shadow-inner" style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${SWATCH[m]} 55%, #6b5330)` }} />
                    {METAL_LABEL[m]}
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => { add(p.id, metal, p.kind === 'ring' ? '12' : undefined); setAdded(true); }}
              className="h-12 px-8 bg-dlv-ink text-dlv-ivory font-body text-[13px] tracking-[0.18em] uppercase hover:bg-dlv-gold transition"
            >
              {added ? 'Added to bag ✓' : 'Add to bag'}
            </button>
            <button
              type="button"
              onClick={() => box.current?.toggle()}
              className="hidden lg:inline-flex items-center h-12 px-8 border border-dlv-ink/25 font-body text-[13px] tracking-[0.18em] uppercase hover:border-dlv-gold transition"
            >
              {isOpen ? 'Close the box' : 'Open the box'}
            </button>
          </div>

          <div className="mt-10 flex items-center gap-5">
            <button type="button" aria-label="Previous piece" onClick={() => go(-1)} className="h-12 w-12 rounded-full border border-dlv-ink/20 grid place-items-center hover:border-dlv-gold transition">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="font-body text-sm tracking-[0.25em] whitespace-nowrap">0{i + 1} / 0{SLIDES.length}</span>
            <button type="button" aria-label="Next piece" onClick={() => go(1)} className="h-12 w-12 rounded-full border border-dlv-ink/20 grid place-items-center hover:border-dlv-gold transition">
              <ArrowRight className="h-4 w-4" />
            </button>
            <span className="hidden lg:block font-body text-sm text-dlv-muted ml-2">Drag the piece to turn it</span>
          </div>
        </div>
      </div>
    </section>
  );
}
