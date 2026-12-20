'use client';

import React, { useState } from 'react';
import { PRODUCTS } from '@/lib/catalog';

/**
 * Developer tool: renders a studio image of every product.
 * Open /dev/renders while running `npm run dev`, click "Render all", then
 * "Download all" and put the files in /public/renders.
 * Replace them with real product photos whenever you have them.
 */
export default function RendersPage() {
  const [shots, setShots] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const list = PRODUCTS;

  const renderAll = async () => {
    setBusy(true);
    const { createProductRenderer } = await import('@/lib/three/renderProduct');
    const r = createProductRenderer(1200);
    const out: Record<string, string> = {};
    for (const p of list) {
      out[p.id] = r.render(p);
      setShots({ ...out });
      await new Promise((res) => setTimeout(res, 30));
    }
    r.dispose();
    (window as unknown as { __renders: Record<string, string> }).__renders = out;
    setBusy(false);
  };

  const downloadAll = () => {
    for (const [id, url] of Object.entries(shots)) {
      const a = document.createElement('a');
      a.href = url;
      a.download = `${id}.webp`;
      a.click();
    }
  };

  return (
    <main className="min-h-screen bg-dlv-silk pt-28 px-6 pb-20 font-body">
      <h1 className="font-display text-5xl">Product renders</h1>
      <p className="mt-2 text-dlv-muted">Developer tool. Saves into <code>/public/renders/&lt;id&gt;.webp</code>.</p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={renderAll} disabled={busy} className="h-11 px-6 bg-dlv-ink text-white disabled:opacity-50" id="render-all">
          {busy ? 'Rendering…' : 'Render all'}
        </button>
        <button type="button" onClick={downloadAll} disabled={!Object.keys(shots).length} className="h-11 px-6 border border-dlv-ink disabled:opacity-40">
          Download all
        </button>
      </div>
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {list.map((p) => (
          <figure key={p.id} className="velvet rounded-lg p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {shots[p.id] ? <img src={shots[p.id]} alt={p.name} className="w-full aspect-square object-contain" /> : <div className="aspect-square" />}
            <figcaption className="text-sm mt-2">{p.name}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
