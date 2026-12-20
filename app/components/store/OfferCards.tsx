'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useSite } from '@/lib/site-context';
import { liveBanners } from '@/lib/site-content';
import { useNow } from '@/lib/use-now';

/** Offer blocks on the home page (Admin → Banners & offers, type "card"). Display only: prices are not changed. */
export default function OfferCards() {
  const { banners } = useSite();
  const now = useNow();
  const cards = liveBanners(banners, now).filter((b) => b.kind === 'card').slice(0, 2);
  if (!cards.length) return null;
  const until = (iso: string | null) =>
    iso ? `Until ${new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}` : 'Limited time';
  return (
    <section aria-label="Current offers" className="bg-dlv-ivory px-5 sm:px-10 py-14 sm:py-16">
      <div className={`mx-auto grid max-w-[1240px] gap-5 ${cards.length > 1 ? 'lg:grid-cols-2' : ''}`}>
        {cards.map((b) => {
          const external = /^https:/.test(b.ctaHref);
          const cls = 'mt-7 inline-flex h-12 items-center gap-2 border border-dlv-champagne/60 px-6 font-body text-[12px] tracking-[0.2em] uppercase text-dlv-champagne hover:bg-dlv-champagne hover:text-dlv-ink transition';
          return (
            <article key={b.id} className="relative overflow-hidden rounded-3xl bg-dlv-ink px-7 py-10 sm:px-12 sm:py-14 text-dlv-ivory">
              <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(214,185,129,0.28),transparent_65%)]" />
              <p className="relative font-body text-[11px] tracking-[0.4em] uppercase text-dlv-champagne">Offer · {until(b.endsAt)}</p>
              <h2 className="relative font-display mt-4 text-[clamp(32px,4vw,52px)] font-light leading-[1.05]">{b.title}</h2>
              {b.body && <p className="relative mt-4 max-w-xl whitespace-pre-line font-body text-[15px] leading-relaxed text-dlv-ivory/75">{b.body}</p>}
              {b.ctaHref && (external
                ? <a href={b.ctaHref} target="_blank" rel="noopener" className={`relative ${cls}`}>{b.ctaLabel} <ArrowRight className="h-4 w-4" /></a>
                : <Link href={b.ctaHref} className={`relative ${cls}`}>{b.ctaLabel} <ArrowRight className="h-4 w-4" /></Link>)}
            </article>
          );
        })}
      </div>
    </section>
  );
}
