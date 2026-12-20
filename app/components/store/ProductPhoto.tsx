'use client';

import { useEffect, useState } from 'react';
import type { Metal, Product } from '@/lib/catalog';
import { METAL_LABEL } from '@/lib/catalog';
import { metalView, recolour } from '@/lib/photo/recolour';

/**
 * The product's own photo in the chosen metal colour: the owner's photo for that
 * metal if there is one, otherwise the main photo with its gold recoloured on screen.
 */
export default function ProductPhoto({ product, metal, className = '' }: { product: Product; metal: Metal; className?: string }) {
  const view = metalView(product, metal);
  const urls = view.kind === 'none' ? product.images ?? [] : view.urls;
  const [shot, setShot] = useState(0);
  const [shown, setShown] = useState<Record<string, string>>({});
  const src = urls[Math.min(shot, urls.length - 1)];

  useEffect(() => { setShot(0); }, [product.id]);
  useEffect(() => {
    if (view.kind !== 'recolour' || !src) return;
    let live = true;
    recolour(src, product.metal, metal).then((u) => { if (live) setShown((s) => ({ ...s, [`${src}|${metal}`]: u })); }).catch(() => {});
    return () => { live = false; };
  }, [view.kind, src, product.metal, metal]);

  const display = view.kind === 'recolour' ? shown[`${src}|${metal}`] : src;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {display ? <img src={display} alt={`${product.name} in ${METAL_LABEL[metal].toLowerCase()}`} className="absolute inset-0 h-full w-full object-cover" />
        : <div className="absolute inset-0 grid place-items-center font-body text-sm text-dlv-muted">Changing the colour…</div>}
      {view.kind === 'recolour' && display && (
        <p className="absolute right-3 top-4 rounded-full bg-white/85 px-3 py-1 font-body text-[11px] text-dlv-ink/70 shadow">Colour preview</p>
      )}
      {urls.length > 1 && (
        <div className="absolute bottom-4 left-4 flex gap-2">
          {urls.map((u, i) => (
            <button key={u} type="button" onClick={() => setShot(i)} aria-label={`Photo ${i + 1}`}
              className={`h-14 w-14 overflow-hidden rounded-lg border-2 ${i === shot ? 'border-dlv-gold' : 'border-white/70'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
