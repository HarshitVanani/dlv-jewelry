'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useSite } from '@/lib/site-context';
import { liveBanners } from '@/lib/site-content';
import { useNow } from '@/lib/use-now';

/**
 * Thin message strip above the header (Admin → Banners & offers, type "bar").
 * Several live messages take turns. Slides away once the visitor scrolls.
 * Returns whether it is showing, so the header can sit below it.
 */
export function useAnnouncement() {
  const { banners } = useSite();
  const now = useNow();
  const bars = liveBanners(banners, now).filter((b) => b.kind === 'bar');
  const [closed, setClosed] = useState(false);
  const show = bars.length > 0 && !closed;
  useEffect(() => {
    // pages leave room for the bar through this CSS variable (set by the server on first load)
    document.documentElement.style.setProperty('--bar-h', show ? '36px' : '0px');
  }, [show]);
  return { bars, show, close: () => setClosed(true) };
}

export default function AnnouncementBar({ bars, hidden, onClose }: { bars: ReturnType<typeof useAnnouncement>['bars']; hidden: boolean; onClose: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (bars.length < 2) return;
    const t = setInterval(() => setI((n) => n + 1), 6000);
    return () => clearInterval(t);
  }, [bars.length]);
  if (!bars.length) return null;
  const b = bars[i % bars.length];
  const external = /^https:/.test(b.ctaHref);
  return (
    <div role="region" aria-label="Store announcement"
      className={`fixed inset-x-0 top-0 z-[101] h-9 bg-dlv-ink text-dlv-ivory transition-transform duration-500 ${hidden ? '-translate-y-full' : ''}`}>
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-center gap-3 pl-3 pr-10 sm:px-12 font-body text-[11.5px] sm:text-[12.5px] sm:tracking-[0.04em]">
        <p key={b.id} className="truncate animate-[fadein_.5s_ease]">
          {b.title}
          {b.ctaHref && (
            external
              ? <a href={b.ctaHref} target="_blank" rel="noopener" className="ml-1.5 whitespace-nowrap border-b border-dlv-champagne text-dlv-champagne">{b.ctaLabel} →</a>
              : <Link href={b.ctaHref} className="ml-1.5 whitespace-nowrap border-b border-dlv-champagne text-dlv-champagne">{b.ctaLabel} →</Link>
          )}
        </p>
        <button type="button" onClick={onClose} aria-label="Close announcement" className="absolute right-2 grid h-9 w-9 place-items-center text-white/60 hover:text-white">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
