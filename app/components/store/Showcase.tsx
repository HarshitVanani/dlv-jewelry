'use client';

import { useRates } from '@/lib/rates';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import PieceViewer from './PieceViewer';
import { useBag } from './BagContext';
import { CATEGORIES, formatINR, priceOf, renderSrc, type CategoryId, type Product } from '@/lib/catalog';
import { useCatalog } from '@/lib/catalog-context';
import { buzz } from '@/lib/haptics';

/**
 * The showcase: a jewellery counter with drawers. Tap a drawer to slide it out;
 * every piece rests on velvet. Hover (or press and hold) a piece for the loupe,
 * tap it to open it in its own ring box.
 */
export default function Showcase() {
  useRates(); // re-render when live gold rates arrive
  const { products: PRODUCTS } = useCatalog();
  const [open, setOpen] = useState<CategoryId | null>('rings');
  const [viewing, setViewing] = useState<Product | null>(null);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [touch, setTouch] = useState(false);
  const { add } = useBag();
  const refs = useRef<Record<string, HTMLDivElement | null>>({});

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the pointer type is only known in the browser
  useEffect(() => { setTouch(!matchMedia('(hover: hover) and (pointer: fine)').matches); }, []);

  const pull = useCallback((id: CategoryId, scroll = false) => {
    setOpen((cur) => (cur === id && !scroll ? null : id));
    buzz(8);
    if (scroll) setTimeout(() => refs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }, []);

  useEffect(() => {
    const on = (e: Event) => pull((e as CustomEvent<CategoryId>).detail, true);
    window.addEventListener('dlv:open-drawer', on);
    return () => window.removeEventListener('dlv:open-drawer', on);
  }, [pull]);

  return (
    <section id="showcase" className="relative bg-dlv-ivory py-20 sm:py-28 px-4 sm:px-8 scroll-mt-20">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 sm:mb-14 px-2">
          <div>
            <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">The showcase</p>
            <h2 className="font-display mt-4 text-[clamp(44px,6vw,80px)] font-light leading-[0.98]">Pull out a <em className="text-dlv-gold">drawer</em></h2>
            <p className="font-body mt-4 max-w-lg text-dlv-muted leading-relaxed">Every piece rests on velvet, just like at our counter. Tap a piece to see it in its own box.</p>
          </div>
          <p className="font-body text-sm text-dlv-muted flex items-center gap-3">
            <span className="loupe-mini" aria-hidden="true" />
            {touch ? 'Press and hold a piece to look through the loupe' : 'Move over a piece to look through the loupe'}
          </p>
        </div>

        {/* the counter */}
        <div className="cabinet rounded-[18px] p-3 sm:p-4">
          <div className="glass-top mb-3 sm:mb-4" />
          {CATEGORIES.map((c) => {
            const items = PRODUCTS.filter((p) => p.category === c.id);
            const isOpen = open === c.id;
            return (
              <div key={c.id} ref={(el) => { refs.current[c.id] = el; }} className="mb-3 last:mb-0 scroll-mt-28" style={{ perspective: 1200 }}>
                <button
                  type="button"
                  onClick={() => pull(c.id)}
                  aria-expanded={isOpen}
                  aria-controls={`tray-${c.id}`}
                  className={`drawer-front relative z-10 w-full grid grid-cols-[1fr_auto_1fr] items-center gap-3 h-[84px] sm:h-[92px] px-4 sm:px-8 rounded-[10px] text-left transition-transform duration-500 ${isOpen ? 'is-open' : ''}`}
                >
                  <span className="min-w-0">
                    <span className="block font-display text-[26px] sm:text-[32px] leading-none text-dlv-ink">{c.name}</span>
                    <span className="block font-body text-xs sm:text-sm text-dlv-muted mt-1.5 truncate">{c.line}</span>
                  </span>
                  <span className="handle" aria-hidden="true"><span className="brass" /></span>
                  <span className="flex items-center justify-end gap-3 font-body text-sm text-dlv-muted">
                    <span className="hidden sm:inline">{items.length} pieces</span>
                    <ChevronDown className={`h-5 w-5 transition-transform duration-500 ${isOpen ? 'rotate-180' : ''}`} />
                  </span>
                </button>

                <div id={`tray-${c.id}`} className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.3,0.8,0.25,1)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={isOpen ? { rotateX: 0, opacity: 1, y: 0 } : { rotateX: -28, opacity: 0, y: -16 }}
                      transition={{ duration: 0.7, ease: [0.3, 0.8, 0.25, 1] }}
                      style={{ transformOrigin: '50% 0%' }}
                      className="velvet tray mx-2 sm:mx-4 rounded-b-[12px] px-3 sm:px-6 pt-6 pb-6"
                    >
                      <div className="slots flex lg:grid lg:grid-cols-4 gap-3 sm:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-2 -mx-1 px-1">
                        {items.map((p) => (
                          <article key={p.id} className="slot snap-center shrink-0 basis-[72%] sm:basis-[44%] lg:basis-auto rounded-[12px] p-3 sm:p-4 flex flex-col">
                            <button
                              type="button"
                              data-loupe
                              onClick={(e) => { if ((e.currentTarget as HTMLElement).dataset.held) return; setViewing(p); }}
                              className="relative aspect-square w-full"
                              aria-label={`View ${p.name}`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={renderSrc(p)} alt={p.name} loading="lazy" draggable={false} className={`piece absolute inset-0 h-full w-full ${p.images?.length ? 'object-cover rounded-[10px]' : 'object-contain'}`} />
                              {p.tag && <span className="absolute left-0 top-0 font-body text-[10px] tracking-[0.2em] uppercase bg-white/80 px-2 py-1 rounded-sm">{p.tag}</span>}
                            </button>
                            <h3 className="font-display text-[21px] leading-tight mt-2">{p.name}</h3>
                            <p className="font-body text-xs text-dlv-muted mt-1">{p.karat}KT · {p.stoneCarat > 0 ? `${p.stoneCarat.toFixed(2)} ct lab-grown` : 'plain gold'}</p>
                            <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                              <span className="font-body font-medium">{formatINR(priceOf(p))}</span>
                              <button
                                type="button"
                                onClick={() => { add(p.id, p.metal, p.kind === 'ring' ? '12' : undefined); setAdded((a) => ({ ...a, [p.id]: true })); }}
                                className={`h-10 px-4 rounded-full border text-[12px] font-body tracking-wide transition ${added[p.id] ? 'bg-dlv-ink text-dlv-ivory border-dlv-ink' : 'border-dlv-ink/25 hover:border-dlv-ink'}`}
                              >
                                {added[p.id] ? 'Added ✓' : 'Add'}
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <PieceViewer product={viewing} onClose={() => setViewing(null)} />
    </section>
  );
}
