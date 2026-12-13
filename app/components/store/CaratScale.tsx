'use client';

import React from 'react';
import type { Shape } from '@/lib/catalog';

/**
 * True carat size: the stone drawn to scale on an average finger (17 mm wide)
 * next to a ₹10 coin (27 mm), so "1.5 carat" becomes something you can picture.
 * Sizes are typical face-up measurements of well-cut lab-grown stones.
 */
const ONE_CT: Record<Shape, [number, number]> = {
  // [length, width] in mm at 1 carat
  round: [6.5, 6.5], oval: [7.7, 5.7], pear: [8.5, 5.5], emerald: [7.0, 5.0], princess: [5.5, 5.5], radiant: [6.6, 5.3],
};

export function stoneMM(shape: Shape, carat: number): [number, number] {
  const k = Math.cbrt(carat);
  const [l, w] = ONE_CT[shape];
  return [Math.round(l * k * 10) / 10, Math.round(w * k * 10) / 10];
}

function StoneOutline({ shape, l, w, cx, cy }: { shape: Shape; l: number; w: number; cx: number; cy: number }) {
  const common = { fill: 'url(#stoneFill)', stroke: '#8d7a5c', strokeWidth: 0.25 };
  if (shape === 'round') return <circle cx={cx} cy={cy} r={l / 2} {...common} />;
  if (shape === 'oval') return <ellipse cx={cx} cy={cy} rx={w / 2} ry={l / 2} {...common} />;
  if (shape === 'princess') return <rect x={cx - w / 2} y={cy - l / 2} width={w} height={l} {...common} />;
  if (shape === 'pear') {
    const t = cy - l / 2, b = cy + l / 2, r = w / 2;
    return <path d={`M${cx} ${t} C${cx + r * 0.7} ${t + l * 0.3} ${cx + r} ${b - r * 1.3} ${cx + r} ${b - r} A${r} ${r} 0 0 1 ${cx - r} ${b - r} C${cx - r} ${b - r * 1.3} ${cx - r * 0.7} ${t + l * 0.3} ${cx} ${t}Z`} {...common} />;
  }
  // emerald / radiant: rectangle with cut corners
  const c = Math.min(l, w) * 0.18;
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - l / 2, y1 = cy + l / 2;
  return <polygon points={`${x0 + c},${y0} ${x1 - c},${y0} ${x1},${y0 + c} ${x1},${y1 - c} ${x1 - c},${y1} ${x0 + c},${y1} ${x0},${y1 - c} ${x0},${y0 + c}`} {...common} />;
}

export default function CaratScale({ shape, carat }: { shape: Shape; carat: number }) {
  const [l, w] = stoneMM(shape, carat);
  const FINGER = 17;
  // drawing units are millimetres
  return (
    <figure className="rounded-xl bg-white/70 border border-black/5 p-4">
      <svg viewBox="0 0 64 44" className="w-full h-auto" role="img" aria-label={`A ${carat} carat ${shape} stone is about ${l} by ${w} millimetres, shown to scale on a finger.`}>
        <defs>
          <radialGradient id="stoneFill" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#e9edf0" />
            <stop offset="1" stopColor="#b9c1c7" />
          </radialGradient>
          <linearGradient id="skin" x1="0" x2="1">
            <stop offset="0" stopColor="#c9967a" />
            <stop offset="0.5" stopColor="#ddb096" />
            <stop offset="1" stopColor="#c69176" />
          </linearGradient>
          <linearGradient id="gold" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#f1d38a" />
            <stop offset="1" stopColor="#b58a3c" />
          </linearGradient>
        </defs>
        {/* finger, seen from above */}
        <g transform="translate(14 0)">
          <path d={`M0 44 L0 9 Q0 1 ${FINGER / 2} 1 Q${FINGER} 1 ${FINGER} 9 L${FINGER} 44 Z`} fill="url(#skin)" />
          <path d={`M3 8 Q3 3 ${FINGER / 2} 3 Q${FINGER - 3} 3 ${FINGER - 3} 8 L${FINGER - 3} 12 Q${FINGER / 2} 13.5 3 12 Z`} fill="#efd3c3" opacity="0.8" />
          <path d={`M3 19 Q${FINGER / 2} 20.5 ${FINGER - 3} 19`} stroke="#a9765d" strokeWidth="0.25" fill="none" opacity="0.6" />
          {/* band */}
          <rect x="-0.6" y="28.6" width={FINGER + 1.2} height="2.2" rx="1" fill="url(#gold)" />
          <StoneOutline shape={shape} l={l} w={w} cx={FINGER / 2} cy={29.7} />
        </g>
        {/* ₹10 coin for scale */}
        <g transform="translate(48.5 29)">
          <circle r="13.5" fill="#d9c79a" stroke="#a89060" strokeWidth="0.4" />
          <circle r="11.2" fill="none" stroke="#b9a36f" strokeWidth="0.3" />
          <text y="1.4" textAnchor="middle" fontSize="4.6" fill="#6f5c35" fontFamily="sans-serif">₹10</text>
        </g>
      </svg>
      <figcaption className="mt-2 font-body text-xs text-dlv-muted leading-relaxed">
        <span className="text-dlv-ink font-medium">{l === w ? `${l} mm across` : `${l} × ${w} mm`}</span>, shown to scale on an average finger (17 mm). It covers about {Math.round((w / FINGER) * 100)}% of the finger&apos;s width.
        <span className="block opacity-80">The ₹10 coin (27 mm) is drawn to the same scale.</span>
      </figcaption>
    </figure>
  );
}
