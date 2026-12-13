'use client';

import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { CLARITIES } from '@/lib/custom';
import { formatINR } from '@/lib/catalog';

/**
 * Lab-grown vs mined: drag across one stone. Both halves are the same diamond
 * picture, because to the eye (and a jeweller's loupe) they are the same.
 * Mined price is a sample figure for comparison; the owner sets real numbers.
 */
const MINED_PER_CT = 450000; // sample: 1 ct natural round, similar grade
const FACTS: [string, string, string][] = [
  ['Made of', 'Pure carbon', 'Pure carbon'],
  ['Hardness', '10 on the Mohs scale', '10 on the Mohs scale'],
  ['Sparkle & fire', 'Same', 'Same'],
  ['Graded by', 'IGI / GIA', 'IGI / GIA'],
  ['Where from', 'Grown in a lab in weeks', 'Mined over billions of years'],
];

export default function LabVsMined() {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const lab = CLARITIES[0].perCarat;
  const saving = Math.round((1 - lab / MINED_PER_CT) * 100);

  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(4, Math.min(96, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <section id="lab-vs-mined" className="bg-dlv-ivory py-20 sm:py-28 px-6 sm:px-10">
      <div className="mx-auto max-w-[1240px] grid gap-10 lg:grid-cols-2 lg:items-center">
        <div
          ref={box}
          className="relative aspect-square w-full max-w-[560px] mx-auto overflow-hidden rounded-3xl bg-[#ece4d8] select-none touch-none cursor-ew-resize"
          onPointerDown={(e) => { drag.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); move(e.clientX); }}
          onPointerMove={(e) => drag.current && move(e.clientX)}
          onPointerUp={() => (drag.current = false)}
          role="slider" aria-label="Compare lab-grown and mined" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)} tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'ArrowLeft') setPos((p) => Math.max(4, p - 4)); if (e.key === 'ArrowRight') setPos((p) => Math.min(96, p + 4)); }}
        >
          {/* the same stone on both sides */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/renders/rg-solitaire-round.webp" alt="A diamond solitaire" draggable={false} className="absolute inset-0 h-full w-full object-cover scale-[2.3] translate-y-[60%]" />
          <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/renders/rg-solitaire-round.webp" alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover scale-[2.3] translate-y-[60%]" />
          </div>
          <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1.5 font-body text-[11px] tracking-[0.2em] uppercase backdrop-blur">Lab-grown</span>
          <span className="absolute right-4 top-4 rounded-full bg-dlv-ink/80 px-3 py-1.5 font-body text-[11px] tracking-[0.2em] uppercase text-white backdrop-blur">Mined</span>
          <div className="absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" style={{ left: `${pos}%` }}>
            <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-dlv-ink shadow-lg">
              <MoveHorizontal className="h-5 w-5" />
            </span>
          </div>
          <p className="absolute inset-x-0 bottom-4 text-center font-body text-xs text-dlv-ink/70">Drag across. Can you see a difference?</p>
        </div>

        <div>
          <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">Lab-grown vs mined</p>
          <h2 className="font-display mt-4 text-[clamp(38px,5vw,62px)] font-light leading-[1.0]">The same diamond.<br /><em className="text-dlv-gold">A different price.</em></h2>
          <p className="font-body mt-4 max-w-lg text-dlv-muted leading-relaxed">
            A lab-grown diamond is a real diamond: same crystal, same hardness, same sparkle. Only specialist lab equipment can tell where it was made.
          </p>
          <div className="mt-7 grid grid-cols-2 gap-3 max-w-lg">
            <div className="rounded-2xl bg-white p-5 ring-1 ring-dlv-gold/40">
              <p className="font-body text-[11px] tracking-[0.2em] uppercase text-dlv-gold">Lab-grown · 1 ct</p>
              <p className="font-display mt-2 text-[34px] font-light leading-none">{formatINR(lab)}</p>
            </div>
            <div className="rounded-2xl bg-white/50 p-5 ring-1 ring-black/5">
              <p className="font-body text-[11px] tracking-[0.2em] uppercase text-dlv-muted">Mined · 1 ct</p>
              <p className="font-display mt-2 text-[34px] font-light leading-none text-dlv-muted">{formatINR(MINED_PER_CT)}</p>
            </div>
          </div>
          <p className="mt-3 font-body text-sm"><span className="font-medium text-dlv-gold">You keep about {saving}%</span> <span className="text-dlv-muted">· sample prices for the stone alone, similar grade</span></p>

          <table className="mt-7 w-full max-w-lg font-body text-[13px]">
            <thead>
              <tr className="text-left text-[11px] tracking-[0.2em] uppercase text-dlv-muted">
                <th className="pb-2 font-normal" />
                <th className="pb-2 font-normal">Lab-grown</th>
                <th className="pb-2 font-normal">Mined</th>
              </tr>
            </thead>
            <tbody>
              {FACTS.map(([k, a, b]) => (
                <tr key={k} className="border-t border-black/10">
                  <td className="py-2.5 pr-3 text-dlv-muted">{k}</td>
                  <td className="py-2.5 pr-3">{a}</td>
                  <td className="py-2.5">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
