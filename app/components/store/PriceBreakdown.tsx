'use client';

import { useRates } from '@/lib/rates';
import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatINR, priceBreakdown, type Product } from '@/lib/catalog';

/** "How is this priced?" – gold, making, diamonds and GST, each shown on its own. */
export default function PriceBreakdown({ product, dark = false, defaultOpen = false }: { product: Product; dark?: boolean; defaultOpen?: boolean }) {
  useRates(); // re-render when live gold rates arrive
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const b = priceBreakdown(product);
  const muted = dark ? 'text-white/60' : 'text-dlv-muted';
  const line = dark ? 'border-white/15' : 'border-black/10';
  const rows: [string, string, number][] = [
    ['Gold', `${b.weight} g of ${b.karat}KT at ${formatINR(b.ratePerGram)}/g`, b.gold],
    ['Making charges', `${formatINR(b.makingPerGram)}/g`, b.making],
    ...(b.stoneCarat > 0 || b.stones > 0 ? [[b.stoneCount > 1 ? 'Diamonds' : 'Diamond', `${b.stoneCount} lab-grown · ${b.stoneCarat} ct total`, b.stones] as [string, string, number]] : []),
    ['GST', `${Math.round(b.gstRate * 100)}% on the total`, b.gst],
  ];
  return (
    <div className={`font-body ${dark ? 'text-white' : 'text-dlv-ink'}`}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 text-[13px] underline underline-offset-4 decoration-dotted ${muted} hover:text-dlv-gold`}>
        How is this priced? <ChevronDown className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <div id={id} hidden={!open} className={`mt-3 rounded-xl border ${line} ${dark ? 'bg-white/5' : 'bg-white/70'} p-4`}>
        <table className="w-full text-[13px]">
          <tbody>
            {rows.map(([k, d, v]) => (
              <tr key={k} className={`border-b ${line} last:border-0`}>
                <td className="py-2 pr-2 align-top">
                  <span className="block">{k}</span>
                  <span className={`block text-[11px] ${muted}`}>{d}</span>
                </td>
                <td className="py-2 text-right align-top tabular-nums">{formatINR(v)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="pt-3 font-medium">Total</td>
              <td className="pt-3 text-right font-medium tabular-nums">{formatINR(b.total)}</td>
            </tr>
          </tfoot>
        </table>
        <p className={`mt-3 text-[11px] leading-relaxed ${muted}`}>
          24KT gold today: {formatINR(b.rate24k)}/g (sample rate). The gold part moves with the daily rate; making and diamonds stay fixed.
        </p>
      </div>
    </div>
  );
}
