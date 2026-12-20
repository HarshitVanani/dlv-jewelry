'use client';

import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import type { Product } from '@/lib/catalog';
import { uploadPhoto } from '@/lib/admin/photos-client';
import { cutoutFor, type Cutout } from '@/lib/photo/cutout';

/**
 * Shows the cut-out the try-on will hang on the customer's ear or neck, made from
 * the main photo. If the photo's background is too busy, the owner can upload a
 * ready cut-out (transparent PNG) instead.
 */
export default function TryOnPicture({ product, value, onChange, productId }: { product: Product; value: string; onChange: (v: string) => void; productId: string }) {
  const [cut, setCut] = useState<Cutout | null>(null);
  const [state, setState] = useState<'idle' | 'busy' | 'none'>('idle');
  const [err, setErr] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const key = `${product.id}|${(product.images ?? []).join(',')}|${value}|${product.kind}`;

  // make (or re-make) the cut-out whenever the photos change; it runs in the browser
  /* eslint-disable react-hooks/set-state-in-effect -- loading state for an async job */
  useEffect(() => {
    const pr = cutoutFor(product, product.metal);
    if (!pr) { setCut(null); setState('none'); return; }
    let live = true;
    setState('busy');
    pr.then((c) => { if (live) { setCut(c); setState('idle'); } }).catch(() => { if (live) { setCut(null); setState('none'); } });
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  /* eslint-enable react-hooks/set-state-in-effect */

  const upload = async (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    if (f.type !== 'image/png' && f.type !== 'image/webp') { setErr('Please use a PNG (or WebP) with a transparent background.'); return; }
    setErr(''); setState('busy');
    try { onChange(await uploadPhoto(f, `${productId}-tryon`, { keepFormat: true })); } catch (e) { setErr((e as Error).message); setState('idle'); }
    if (input.current) input.current.value = '';
  };

  return (
    <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl">Try-on picture</h2>
        <button type="button" onClick={() => input.current?.click()} className="inline-flex h-10 items-center gap-2 rounded-full border border-dlv-ink/20 px-4 text-sm hover:border-dlv-ink">
          <ImagePlus className="h-4 w-4" /> {value ? 'Replace cut-out' : 'Upload a cut-out (PNG)'}
        </button>
        <input ref={input} type="file" accept="image/png,image/webp" className="sr-only" onChange={(e) => upload(e.target.files)} />
      </div>
      <p className="mt-1 text-xs text-dlv-muted">
        This is what customers see on their {product.kind === 'pendant' ? 'neck' : 'ear'} in the camera try-on. It is cut out of the main photo automatically;
        photos on a plain white, grey or black background work best.
      </p>
      {err && <p role="alert" className="mt-2 text-sm text-[#a3392b]">{err}</p>}
      <div className="mt-4 flex items-center gap-4">
        <div className="grid h-32 w-32 place-items-center rounded-xl" style={{ background: 'repeating-conic-gradient(#e9e3da 0 25%, #fff 0 50%) 0 0/14px 14px' }}>
          {state === 'busy' ? <Loader2 className="h-5 w-5 animate-spin text-dlv-muted" />
            // eslint-disable-next-line @next/next/no-img-element
            : cut ? <img src={cut.url} alt="Try-on cut-out" className="max-h-28 max-w-28 object-contain" /> : <span className="text-xs text-dlv-muted">Add a photo first</span>}
        </div>
        <div className="text-sm">
          {cut && cut.quality === 'good' && <p className="text-[#2f5a28]">Looks good: customers will try on this picture.</p>}
          {cut && cut.quality === 'poor' && <p className="text-[#7a4b10]">Not clean enough ({cut.why}), so customers see the 3D model instead. Upload a cut-out PNG, or a photo on a plain background.</p>}
          {value && (
            <button type="button" onClick={() => onChange('')} className="mt-2 inline-flex items-center gap-1 text-xs underline underline-offset-4">
              <X className="h-3 w-3" /> Remove the uploaded cut-out (go back to automatic)
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
