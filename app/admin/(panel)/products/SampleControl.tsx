'use client';

import { useTransition } from 'react';
import { Trash2, RotateCcw } from 'lucide-react';
import { removeSamples, restoreSamples } from '@/app/admin/product-actions';

/** Remove (or bring back) the built-in demo pieces that came with the website. */
export default function SampleControl({ left, others }: { left: number; others: number }) {
  const [busy, start] = useTransition();
  if (left > 0) {
    return (
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dlv-gold/40 bg-[#fbf5ea] px-4 py-3 text-sm">
        <p className="text-dlv-ink/80">
          <b className="font-medium">{left} sample pieces</b> came with the website (the 3D-rendered rings, studs, pendants and bracelets).
          {others === 0 && ' Add or import your own products first, or the shop will be empty.'}
        </p>
        <button type="button" disabled={busy || others === 0}
          onClick={() => { if (confirm(`Remove the ${left} sample pieces from the website?\n\nYour own ${others} products are not touched. You can bring the samples back later.`)) start(() => removeSamples()); }}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#b3261e]/40 bg-white px-4 text-[#b3261e] hover:bg-[#b3261e] hover:text-white disabled:opacity-40">
          <Trash2 className="h-4 w-4" /> {busy ? 'Removing…' : 'Remove sample pieces'}
        </button>
      </div>
    );
  }
  return (
    <p className="mt-4 text-right text-xs text-dlv-muted">
      <button type="button" disabled={busy} onClick={() => start(() => restoreSamples())} className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-dlv-gold">
        <RotateCcw className="h-3 w-3" /> {busy ? 'Bringing back…' : 'Bring back the 16 sample pieces'}
      </button>
    </p>
  );
}
