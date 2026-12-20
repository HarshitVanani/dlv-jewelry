'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { METAL_LABEL, type Metal } from '@/lib/catalog';
import { uploadPhoto } from '@/lib/admin/photos-client';

const ALL: Metal[] = ['yellow', 'rose', 'white'];

/** Photos of the same piece made in the other metal colours (optional). */
export default function OtherMetals({ mainMetal, value, onChange, productId }: {
  mainMetal: Metal; value: Partial<Record<Metal, string[]>>; onChange: (v: Partial<Record<Metal, string[]>>) => void; productId: string;
}) {
  const [busy, setBusy] = useState<Metal | null>(null);
  const [err, setErr] = useState('');
  const inputs = useRef<Partial<Record<Metal, HTMLInputElement | null>>>({});
  const others = ALL.filter((m) => m !== mainMetal);

  const add = async (m: Metal, files: FileList | null) => {
    if (!files?.length) return;
    setErr(''); setBusy(m);
    let list = [...(value[m] ?? [])];
    for (const f of Array.from(files).slice(0, 6)) {
      try { list = [...list, await uploadPhoto(f, `${productId}-${m}`)]; onChange({ ...value, [m]: list }); }
      catch (e) { setErr((e as Error).message); }
    }
    setBusy(null);
    const el = inputs.current[m]; if (el) el.value = '';
  };

  return (
    <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
      <h2 className="font-display text-2xl">Other metal colours</h2>
      <p className="mt-1 text-xs text-dlv-muted">
        Optional. Photos of this design made in another gold colour. Without them, the website shows a colour preview made from the main photo
        {mainMetal === 'white' ? ' (not possible from a white-gold photo, so those colours stay off until you add photos)' : ''}.
        In an Excel import, name them like <b>RG-101-rose.jpg</b> or <b>RG-101-white-2.jpg</b>.
      </p>
      {err && <p role="alert" className="mt-2 text-sm text-[#a3392b]">{err}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {others.map((m) => (
          <div key={m} className="rounded-xl border border-black/10 p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">{METAL_LABEL[m]}</span>
              <button type="button" onClick={() => inputs.current[m]?.click()} disabled={busy === m}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dlv-ink/20 px-3 text-xs hover:border-dlv-ink">
                {busy === m ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />} Add
              </button>
              <input ref={(el) => { inputs.current[m] = el; }} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => add(m, e.target.files)} />
            </div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {(value[m] ?? []).map((src) => (
                <li key={src} className="relative h-16 w-16 overflow-hidden rounded-lg bg-[#f3ece2]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${METAL_LABEL[m]} photo`} className="h-full w-full object-cover" />
                  <button type="button" aria-label="Remove photo" onClick={() => onChange({ ...value, [m]: (value[m] ?? []).filter((x) => x !== src) })}
                    className="absolute right-0.5 top-0.5 grid h-6 w-6 place-items-center rounded-full bg-white/90 shadow"><X className="h-3.5 w-3.5" /></button>
                </li>
              ))}
              {!(value[m] ?? []).length && <li className="text-xs text-dlv-muted">{mainMetal === 'white' ? 'No photo' : 'Colour preview'}</li>}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
