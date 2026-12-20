'use client';

import React, { useState } from 'react';
import { sampleById } from '@/lib/catalog';

/**
 * Developer tool: renders the "Every piece, understood" frames from the 3D ring.
 * Run `npm run dev`, open /dev/sequence, click Render, then Download and put the
 * files in /public/sequences/assemble/ (named 001.webp, 002.webp …).
 */
const COUNT = 150;
const SIZE = 1200;
const BG = '#efe6d9';

export default function SequencePage() {
  const [frames, setFrames] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const render = async () => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 50));
    const { renderAssemblyFrames } = await import('@/lib/three/renderProduct');
    const f = renderAssemblyFrames(sampleById('rg-solitaire-round'), COUNT, SIZE, BG);
    (window as unknown as { __frames: string[] }).__frames = f;
    setFrames(f);
    setBusy(false);
  };
  const download = () => frames.forEach((u, i) => { const a = document.createElement('a'); a.href = u; a.download = `${String(i + 1).padStart(3, '0')}.webp`; a.click(); });
  return (
    <main className="min-h-screen bg-dlv-silk pt-28 px-6 pb-20 font-body">
      <h1 className="font-display text-5xl">Assembly sequence</h1>
      <div className="mt-6 flex gap-3">
        <button id="render" type="button" onClick={render} disabled={busy} className="h-11 px-6 bg-dlv-ink text-white disabled:opacity-50">{busy ? 'Rendering…' : `Render ${COUNT} frames`}</button>
        <button type="button" onClick={download} disabled={!frames.length} className="h-11 px-6 border border-dlv-ink disabled:opacity-40">Download</button>
      </div>
      <div className="mt-8 grid grid-cols-4 md:grid-cols-8 gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {frames.filter((_, i) => i % 6 === 0).map((u, i) => <img key={i} src={u} alt="" className="w-full" />)}
      </div>
    </main>
  );
}
