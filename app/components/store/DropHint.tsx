'use client';

import React from 'react';
import { Gift } from 'lucide-react';

/**
 * "Drop a hint": opens WhatsApp with the piece and a link already written, so the
 * visitor only picks who to send it to. The link opens the piece (or the custom
 * design) ready to try on.
 */
export default function DropHint({ name, path, className = '', dark = false }: { name: string; path: string; className?: string; dark?: boolean }) {
  const send = () => {
    const url = `${window.location.origin}${path}`;
    const text = `Not saying anything… but I really love the ${name} from DLV Jewellery 💍\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  return (
    <button type="button" onClick={send}
      className={`inline-flex h-12 items-center justify-center gap-2 border px-6 font-body text-[13px] tracking-[0.16em] uppercase transition ${dark ? 'border-white/25 text-white hover:border-white' : 'border-dlv-ink/20 hover:border-dlv-ink'} ${className}`}>
      <Gift className="h-4 w-4" /> Drop a hint
    </button>
  );
}
