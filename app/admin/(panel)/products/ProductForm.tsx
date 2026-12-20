'use client';

import { useActionState, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUp, ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import { formatINR, priceBreakdown, type Metal, type Product } from '@/lib/catalog';
import OtherMetals from './OtherMetals';
import TryOnPicture from './TryOnPicture';
import { checkProduct, type Raw } from '@/lib/admin/product-input';
import { uploadPhoto } from '@/lib/admin/photos-client';
import { deleteProduct, saveProduct } from '../../product-actions';
import type { FormState } from '../../actions';

type P = Product & { visible?: boolean };

const KINDS: [string, string][] = [['ring', 'Ring'], ['studs', 'Stud earrings'], ['drops', 'Drop earrings'], ['pendant', 'Pendant / necklace'], ['bracelet', 'Bracelet / bangle']];
const SHAPES = ['round', 'oval', 'pear', 'emerald', 'princess', 'radiant'];

export default function ProductForm({ product, gold24 }: { product: P | null; gold24: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, null);
  const p = product;
  const [v, setV] = useState<Record<string, string>>({
    id: p?.id ?? '', name: p?.name ?? '', kind: p?.kind ?? 'ring', shape: p?.shape ?? 'round', metal: p?.metal ?? 'yellow',
    karat: String(p?.karat ?? 18), goldWeight: p ? String(p.goldWeight) : '', stoneCarat: p ? String(p.stoneCarat) : '',
    stoneCount: p ? String(p.stoneCount) : '', stoneValue: p ? String(p.stoneValue) : '', makingPerGram: p ? String(p.makingPerGram) : '',
    tag: p?.tag ?? '', description: p?.description ?? '', stock: p?.stock != null ? String(p.stock) : '',
  });
  const [flags, setFlags] = useState({ halo: !!p?.opts?.halo, pave: !!p?.opts?.pave, sides: !!p?.opts?.sides, flower: !!p?.opts?.flower, visible: p?.visible ?? true });
  const [images, setImages] = useState<string[]>(p?.images ?? []);
  const [metalPhotos, setMetalPhotos] = useState<Partial<Record<Metal, string[]>>>(p?.opts?.metalPhotos ?? {});
  const [tryon, setTryon] = useState<string>(p?.opts?.tryon ?? '');
  const [uploading, setUploading] = useState(0);
  const [upErr, setUpErr] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((o) => ({ ...o, [k]: e.target.value }));

  // live check + price, exactly as the website will work it out
  const check = useMemo(() => checkProduct({ ...v, ...Object.fromEntries(Object.entries(flags).map(([k, b]) => [k, b ? 'yes' : 'no'])) } as Raw, p), [v, flags, p]);
  const bd = check.product ? priceBreakdown(check.product, gold24) : null;

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setUpErr('');
    const id = v.id || p?.id || 'new';
    for (const f of Array.from(files).slice(0, 12 - images.length)) {
      setUploading((n) => n + 1);
      try { const url = await uploadPhoto(f, id); setImages((l) => [...l, url]); }
      catch (e) { setUpErr((e as Error).message); }
      finally { setUploading((n) => n - 1); }
    }
    if (fileInput.current) fileInput.current.value = '';
  };
  const move = (i: number) => setImages((l) => { const c = [...l]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; return c; });

  const field = 'mt-1.5 h-11 w-full rounded-lg border border-black/15 bg-white px-3 text-[15px]';
  const label = 'block text-sm';

  return (
    <form action={action} className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
      <input type="hidden" name="originalId" value={p?.id ?? ''} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="metalPhotos" value={JSON.stringify(metalPhotos)} />
      <input type="hidden" name="tryon" value={tryon} />

      <div className="space-y-6">
        <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
          <h2 className="font-display text-2xl">Details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={label}>Name<input name="name" value={v.name} onChange={set('name')} required className={field} placeholder="e.g. Majestic Halo Ring" /></label>
            <label className={label}>Product code
              <input name="id" value={p ? p.id : v.id} onChange={set('id')} disabled={!!p} className={`${field} ${p ? "" : "uppercase"} disabled:bg-black/5`} placeholder="e.g. RG-101 (leave blank to create one)" />
              {p && <span className="mt-1 block text-xs text-dlv-muted">Codes can’t change, so links and photos keep working.</span>}
            </label>
            <label className={label}>Type
              <select name="kind" value={v.kind} onChange={set('kind')} className={field}>{KINDS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            </label>
            <label className={label}>Main stone shape
              <select name="shape" value={v.shape} onChange={set('shape')} className={`${field} capitalize`}>{SHAPES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
            </label>
            <label className={`${label} sm:col-span-2`}>Description
              <textarea name="description" value={v.description} onChange={set('description')} rows={2} className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-[15px]" placeholder="One or two lines customers will read" />
            </label>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
          <h2 className="font-display text-2xl">Gold &amp; diamonds</h2>
          <div className="mt-4 grid gap-4 grid-cols-2 sm:grid-cols-3">
            <label className={label}>Metal
              <select name="metal" value={v.metal} onChange={set('metal')} className={field}><option value="yellow">Yellow gold</option><option value="rose">Rose gold</option><option value="white">White gold</option></select>
            </label>
            <label className={label}>Karat
              <select name="karat" value={v.karat} onChange={set('karat')} className={field}><option value="14">14KT</option><option value="18">18KT</option><option value="22">22KT</option></select>
            </label>
            <label className={label}>Gold weight (g)<input name="goldWeight" inputMode="decimal" value={v.goldWeight} onChange={set('goldWeight')} required className={field} placeholder="2.6" /></label>
            <label className={label}>Making (₹ per g)<input name="makingPerGram" inputMode="decimal" value={v.makingPerGram} onChange={set('makingPerGram')} required className={field} placeholder="1400" /></label>
            <label className={label}>Diamonds (total ct)<input name="stoneCarat" inputMode="decimal" value={v.stoneCarat} onChange={set('stoneCarat')} className={field} placeholder="1.42" /></label>
            <label className={label}>Number of stones<input name="stoneCount" inputMode="numeric" value={v.stoneCount} onChange={set('stoneCount')} className={field} placeholder="17" /></label>
            <label className={`${label} col-span-2 sm:col-span-1`}>Diamond value (₹, all stones)<input name="stoneValue" inputMode="decimal" value={v.stoneValue} onChange={set('stoneValue')} className={field} placeholder="42000" /></label>
          </div>
          <fieldset className="mt-5">
            <legend className="text-sm">Setting style <span className="text-dlv-muted">(for the 3D view)</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(['halo', 'pave', 'sides', 'flower'] as const).map((k) => (
                <label key={k} className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3 text-sm ${flags[k] ? 'border-dlv-gold bg-dlv-gold/10' : 'border-black/10'}`}>
                  <input type="checkbox" name={k} checked={flags[k]} onChange={(e) => setFlags((f) => ({ ...f, [k]: e.target.checked }))} className="accent-[#a8823f]" />
                  {{ halo: 'Halo', pave: 'Pavé band', sides: 'Side stones', flower: 'Flower cluster' }[k]}
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl">Photos</h2>
            <button type="button" onClick={() => fileInput.current?.click()} disabled={images.length >= 12}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-dlv-ink/20 px-4 text-sm hover:border-dlv-ink disabled:opacity-40">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {uploading ? `Uploading ${uploading}…` : 'Add photos'}
            </button>
            <input ref={fileInput} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addPhotos(e.target.files)} />
          </div>
          <p className="mt-1 text-xs text-dlv-muted">The first photo is the main one. Photos are resized automatically. {p?.render && !images.length ? 'Until you add photos, the studio render is shown.' : ''}</p>
          {upErr && <p role="alert" className="mt-2 text-sm text-[#a3392b]">{upErr}</p>}
          {images.length > 0 && (
            <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((src, i) => (
                <li key={src} className="group relative aspect-square overflow-hidden rounded-xl bg-[#f3ece2] ring-1 ring-black/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-dlv-ink/80 px-2 py-0.5 text-[10px] text-white">Main</span>}
                  <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
                    {i > 0 ? <button type="button" onClick={() => move(i)} aria-label="Move earlier" className="grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow"><ArrowUp className="h-4 w-4 -rotate-90" /></button> : <span />}
                    <button type="button" onClick={() => setImages((l) => l.filter((x) => x !== src))} aria-label="Remove photo" className="grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow"><X className="h-4 w-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <OtherMetals mainMetal={v.metal as Metal} value={metalPhotos} onChange={setMetalPhotos} productId={v.id || p?.id || 'new'} />
        {(v.kind === 'studs' || v.kind === 'drops' || v.kind === 'pendant') && check.product && (
          <TryOnPicture product={{ ...check.product, images, opts: { ...check.product.opts, metalPhotos, tryon: tryon || undefined } }} value={tryon} onChange={setTryon} productId={v.id || p?.id || 'new'} />
        )}

        <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
          <h2 className="font-display text-2xl">Shop</h2>
          <div className="mt-4 grid gap-4 grid-cols-2">
            <label className={label}>Label
              <select name="tag" value={v.tag} onChange={set('tag')} className={field}><option value="">None</option><option value="New">New</option><option value="Bestseller">Bestseller</option></select>
            </label>
            <label className={label}>Stock (pieces)<input name="stock" inputMode="numeric" value={v.stock} onChange={set('stock')} className={field} placeholder="Leave blank if not tracked" /></label>
          </div>
          <label className="mt-4 inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="visible" checked={flags.visible} onChange={(e) => setFlags((f) => ({ ...f, visible: e.target.checked }))} className="h-4 w-4 accent-[#a8823f]" />
            Show on the website
          </label>
        </section>
      </div>

      {/* live price + save */}
      <aside className="h-fit space-y-4 lg:sticky lg:top-32">
        <div className="rounded-2xl bg-dlv-ink p-6 text-dlv-ivory">
          <p className="text-[11px] tracking-[0.3em] uppercase text-dlv-champagne">Price today</p>
          <p className="font-display mt-2 text-4xl font-light tabular-nums">{bd ? formatINR(bd.total) : '—'}</p>
          {bd && (
            <dl className="mt-4 space-y-1.5 text-sm">
              <div className="flex justify-between"><dt className="text-white/60">Gold ({bd.weight} g × {formatINR(bd.ratePerGram)})</dt><dd className="tabular-nums">{formatINR(bd.gold)}</dd></div>
              <div className="flex justify-between"><dt className="text-white/60">Making</dt><dd className="tabular-nums">{formatINR(bd.making)}</dd></div>
              <div className="flex justify-between"><dt className="text-white/60">Diamonds</dt><dd className="tabular-nums">{formatINR(bd.stones)}</dd></div>
              <div className="flex justify-between"><dt className="text-white/60">GST 3%</dt><dd className="tabular-nums">{formatINR(bd.gst)}</dd></div>
            </dl>
          )}
          {check.errors.length > 0 && <ul className="mt-4 space-y-1 text-xs text-[#f3c2b2]">{check.errors.map((e) => <li key={e}>• {e}</li>)}</ul>}
          {check.warnings.length > 0 && <ul className="mt-3 space-y-1 text-xs text-white/50">{check.warnings.map((e) => <li key={e}>• {e}</li>)}</ul>}
        </div>
        {state?.error && <p role="alert" className="rounded-xl bg-[#fbe9e5] px-4 py-3 text-sm text-[#8f3022]">{state.error}</p>}
        <button type="submit" disabled={pending || uploading > 0}
          className="inline-flex h-12 w-full items-center justify-center gap-2 bg-dlv-ink text-[13px] tracking-[0.18em] uppercase text-dlv-ivory hover:bg-dlv-gold transition disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} {p ? 'Save changes' : 'Add product'}
        </button>
        <Link href="/admin/products" className="flex items-center justify-center gap-1.5 text-sm text-dlv-muted hover:text-dlv-ink"><ArrowLeft className="h-4 w-4" /> Back to products</Link>
        {p && (
          <button type="button" onClick={() => { if (confirm(`Delete “${p.name}” (${p.id}) for good? To take it off the website for now, untick “Show on the website” instead.`)) void deleteProduct(p.id); }}
            className="flex w-full items-center justify-center gap-1.5 text-sm text-[#a3392b] hover:underline">
            <Trash2 className="h-4 w-4" /> Delete product
          </button>
        )}
      </aside>
    </form>
  );
}
