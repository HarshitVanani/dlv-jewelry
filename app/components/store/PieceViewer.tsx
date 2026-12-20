'use client';

import { useRates } from '@/lib/rates';
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Camera } from 'lucide-react';
import Link from 'next/link';
import RingBoxCanvas from './RingBoxCanvas';
import PriceBreakdown from './PriceBreakdown';
import ProductPhoto from './ProductPhoto';
import { metalView } from '@/lib/photo/recolour';
import DropHint from './DropHint';
import EnquiryForm from './EnquiryForm';
import { useBag } from './BagContext';
import { formatINR, METAL_LABEL, priceOf, type Metal, type Product } from '@/lib/catalog';

const SWATCH: Record<Metal, string> = { yellow: '#e2b65e', rose: '#e6a088', white: '#d9dbe0' };
const RING_SIZES = Array.from({ length: 17 }, (_, i) => String(i + 6)); // Indian ring sizes 6–22

/** Opens a piece in its own ring box, with live metal switching. */
export default function PieceViewer({ product, onClose }: { product: Product | null; onClose: () => void }) {
  useRates(); // re-render when live gold rates arrive
  const [metal, setMetal] = useState<Metal>('yellow');
  const [size, setSize] = useState('12');
  const [added, setAdded] = useState(false);
  const [view, setView] = useState<'photo' | '3d'>('photo');
  const [asking, setAsking] = useState(false);
  const { add } = useBag();

  // a different piece was opened: start from its own metal, its photo, nothing added yet
  const [shownId, setShownId] = useState(product?.id);
  if (product && product.id !== shownId) {
    setShownId(product.id);
    setMetal(product.metal);
    setAdded(false);
    setView('photo');
    setAsking(false);
  }

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [product, onClose]);

  // back on the photo, a metal that has no photo (white-gold-only pieces) falls back to the photographed one
  if (product?.images?.length && view === 'photo' && metalView(product, metal).kind === 'none') setMetal(product.metal);

  return (
    <AnimatePresence>
      {product && (
        <motion.div className="fixed inset-0 z-[150] flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#2b231e]/55 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            initial={{ y: 40, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="relative w-full h-full sm:h-auto sm:max-h-[92vh] sm:w-[min(1100px,94vw)] overflow-y-auto sm:overflow-hidden bg-dlv-ivory sm:rounded-2xl shadow-2xl grid sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 h-11 w-11 grid place-items-center rounded-full bg-white/80 backdrop-blur border border-black/5">
              <X className="h-5 w-5" />
            </button>
            {(() => {
              const photos = product.images ?? [];
              const can3d = !photos.length || product.stoneCarat > 0;
              const box = 'h-[52svh] sm:h-[min(78vh,720px)] w-full bg-[#ece2d3]';
              return (
                <div className="relative sm:h-full">
                  {photos.length && view === 'photo'
                    ? <ProductPhoto key={product.id} product={product} metal={metal} className="h-[52svh] sm:h-full sm:min-h-[min(78vh,720px)] w-full bg-[#ece2d3]" />
                    : <RingBoxCanvas key={product.id} product={product} metal={metal} className={box} />}
                  {photos.length > 0 && can3d && (
                    <div className="absolute top-4 left-4 flex rounded-full bg-white/85 p-1 font-body text-[11px] tracking-[0.2em] uppercase shadow">
                      {(['photo', '3d'] as const).map((v) => (
                        <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v}
                          className={`rounded-full px-3 py-1.5 ${view === v ? 'bg-dlv-ink text-dlv-ivory' : 'text-dlv-ink'}`}>
                          {v === 'photo' ? 'Photo' : '3D view'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
            <div className="p-6 sm:p-10 flex flex-col">
              <p className="font-body text-[11px] tracking-[0.38em] uppercase text-dlv-gold">{product.tag ?? product.category}</p>
              <h3 className="font-display text-[40px] sm:text-[46px] font-light leading-[1.02] mt-3">{product.name}</h3>
              <p className="font-body mt-4 text-dlv-muted leading-relaxed">{product.description}</p>
              <dl className="mt-6 grid grid-cols-2 gap-y-3 font-body text-sm border-y border-black/10 py-5">
                <dt className="text-dlv-muted">Gold</dt><dd>{product.karat}KT · {product.goldWeight} g</dd>
                {product.stoneCarat > 0 && (<><dt className="text-dlv-muted">Lab-grown diamonds</dt><dd>{product.stoneCount} · {product.stoneCarat.toFixed(2)} ct</dd></>)}
                <dt className="text-dlv-muted">Style number</dt><dd className="uppercase">{product.id}</dd>
              </dl>

              <p className="font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted mt-6">Metal colour</p>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Metal colour">
                {(Object.keys(METAL_LABEL) as Metal[]).map((m) => {
                  const off = !!product.images?.length && view === 'photo' && metalView(product, m).kind === 'none';
                  return (
                  <button key={m} type="button" role="radio" aria-checked={metal === m} disabled={off} onClick={() => setMetal(m)}
                    title={off ? `Photographed in ${METAL_LABEL[product.metal].toLowerCase()} only` : undefined}
                    className={`flex items-center gap-2 h-11 px-4 rounded-full border font-body text-sm transition disabled:opacity-35 disabled:cursor-not-allowed ${metal === m ? 'border-dlv-gold bg-white' : 'border-black/10 hover:border-black/30'}`}>
                    <span className="h-4 w-4 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${SWATCH[m]} 55%, #6b5330)` }} />
                    {METAL_LABEL[m]}
                  </button>
                  );
                })}
              </div>
              {!!product.images?.length && view === 'photo' && (Object.keys(METAL_LABEL) as Metal[]).some((m) => metalView(product, m).kind === 'none') && (
                <p className="mt-2 font-body text-xs text-dlv-muted">Photographed in {METAL_LABEL[product.metal].toLowerCase()} only{product.stoneCarat > 0 ? ': see the other colours in the 3D view.' : '.'}</p>
              )}

              {product.kind === 'ring' && (
                <label className="mt-5 block font-body text-sm">
                  <span className="text-[11px] tracking-[0.3em] uppercase text-dlv-muted">Ring size (Indian)</span>
                  <select id="ring-size" value={size} onChange={(e) => setSize(e.target.value)} className="mt-2 block h-11 w-40 rounded-md border border-black/15 bg-white px-3 text-base">
                    {RING_SIZES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <span className="mt-1.5 block text-xs text-dlv-muted">Inner diameter about {(13 + (Number(size) - 1) * 0.33).toFixed(1)} mm · made to this size after you order</span>
                </label>
              )}

              <div className="mt-auto pt-8">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-[40px] font-light">{formatINR(priceOf(product))}</span>
                  <span className="font-body text-xs text-dlv-muted">incl. GST · today’s gold rate</span>
                </div>
                <div className="mt-1"><PriceBreakdown product={{ ...product, metal }} /></div>
                <button type="button" onClick={() => { add(product.id, metal, product.kind === 'ring' ? size : undefined); setAdded(true); }}
                  className="mt-4 w-full h-12 bg-dlv-ink text-dlv-ivory font-body text-[13px] tracking-[0.18em] uppercase hover:bg-dlv-gold transition">
                  {added ? 'Added to bag ✓' : 'Add to bag'}
                </button>
                <Link href={`/try-on?p=${product.id}&metal=${metal}`}
                  className="mt-2 w-full h-12 inline-flex items-center justify-center gap-2 border border-dlv-ink/20 font-body text-[13px] tracking-[0.18em] uppercase hover:border-dlv-ink transition">
                  <Camera className="h-4 w-4" /> Try it on
                </Link>
                <DropHint name={product.name} path={`/try-on?p=${product.id}`} className="mt-2 w-full" />
                {!asking ? (
                  <button type="button" onClick={() => setAsking(true)} className="mt-2 w-full h-11 font-body text-[12px] tracking-[0.16em] uppercase text-dlv-ink/75 underline-offset-4 hover:underline">
                    Ask about this piece
                  </button>
                ) : (
                  <EnquiryForm className="mt-5 border-t border-black/10 pt-5" source="piece" productId={product.id}
                    details={`${product.name} (${product.id}), ${product.karat}KT ${METAL_LABEL[metal]}${product.kind === 'ring' ? `, ring size ${size}` : ''} · ${formatINR(priceOf(product))}`}
                    whatsappText={`Hello DLV, I have a question about the ${product.name} (${product.id}).`}
                    messageLabel="Your question" messagePlaceholder="Delivery time, resizing, a different metal…" />
                )}
                {(!product.images?.length || view === '3d') && <p className="mt-3 font-body text-xs text-dlv-muted text-center">Tap the box to close or open it · drag the piece to turn it</p>}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
