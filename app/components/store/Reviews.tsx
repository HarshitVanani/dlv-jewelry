'use client';

import React from 'react';
import { Star, Quote } from 'lucide-react';
import { REVIEWS, type Review } from '@/lib/trust';
import { useSite } from '@/lib/site-context';
import { reviewMonth } from '@/lib/site-content';

/**
 * Customer reviews that slide by on their own. Pauses when hovered or touched,
 * and stops (becomes a swipeable row) for visitors who prefer reduced motion.
 * Real reviews come from Admin → Reviews (only ones the customer agreed to show).
 * Until the first one is added, clearly labelled placeholders show the design.
 */
function Card({ r }: { r: Review }) {
  return (
    <figure className="w-[300px] sm:w-[360px] shrink-0 rounded-2xl bg-white p-6 ring-1 ring-black/5 shadow-[0_18px_40px_-30px_rgba(60,40,10,0.4)]">
      <div className="flex items-center justify-between">
        <div className="flex gap-0.5 text-dlv-gold" role="img" aria-label={`${r.rating} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? 'fill-current' : 'opacity-25'}`} />)}
        </div>
        <Quote className="h-5 w-5 text-dlv-gold/30" />
      </div>
      <blockquote className="mt-4 font-display text-[19px] leading-snug text-dlv-ink">“{r.text}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-black/5 pt-4">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-dlv-silk font-display text-lg text-dlv-gold">{r.name.charAt(0)}</span>
        <span className="font-body text-sm leading-tight">
          <span className="block text-dlv-ink">{r.name}</span>
          <span className="block text-xs text-dlv-muted">{r.city}{r.piece ? ` · ${r.piece}` : ''} · {r.when}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function Reviews() {
  const { reviews, settings } = useSite();
  const sample = reviews.length === 0;
  const list: Review[] = sample
    ? REVIEWS
    : reviews.map((r) => ({ name: r.name, city: r.city, rating: r.rating, text: r.text, piece: r.piece || undefined, when: reviewMonth(r.reviewedOn) }));
  const allGoogle = !sample && reviews.every((r) => r.source === 'Google');
  const average = sample ? 0 : reviews.reduce((a, r) => a + r.rating, 0) / reviews.length;
  // one row for a few reviews, two rows once there are enough to fill them
  const half = list.length >= 6 ? Math.ceil(list.length / 2) : list.length;
  const rows = [list.slice(0, half), list.slice(half)].filter((r) => r.length);
  return (
    <section id="reviews" className="bg-dlv-ivory py-20 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">In their words</p>
          <h2 className="font-display mt-4 text-[clamp(38px,5vw,60px)] font-light leading-[1.0]">Loved by the people who wear it</h2>
        </div>
        {!sample && (
          <div className="flex items-center gap-2 font-body text-sm">
            <span className="flex text-dlv-gold" role="img" aria-label={`Average ${average.toFixed(1)} out of 5`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-4 w-4 ${i < Math.round(average) ? 'fill-current' : 'opacity-25'}`} />)}</span>
            <span className="text-dlv-muted">{average.toFixed(1)} · {reviews.length} {allGoogle ? 'Google ' : ''}review{reviews.length > 1 ? 's' : ''}</span>
            {settings.googleReviews && <a href={settings.googleReviews} target="_blank" rel="noopener" className="ml-2 border-b border-dlv-gold pb-0.5 text-dlv-ink hover:text-dlv-gold">Read all on Google</a>}
          </div>
        )}
      </div>
      {sample && (
        <p className="mx-auto max-w-[1240px] px-5 sm:px-10 mt-3 font-body text-xs text-dlv-muted">Placeholder reviews to show the design. Real reviews added in the admin panel appear here instead.</p>
      )}

      {list.length < 4 ? (
        <div className="mx-auto mt-10 flex max-w-[1240px] flex-wrap justify-center gap-5 px-5 sm:px-10">
          {list.map((r, i) => <Card key={i} r={r} />)}
        </div>
      ) : (
      <div className="reviews-marquee mt-10 space-y-5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        {rows.map((row, k) => (
          <div key={k} className="reviews-track flex w-max gap-5" style={{ animationDirection: k ? 'reverse' : 'normal', animationDuration: `${45 + k * 8}s` }}>
            {/* two copies make the loop seamless */}
            {[...row, ...row, ...row, ...row].map((r, i) => <div key={i} aria-hidden={i >= row.length}><Card r={r} /></div>)}
          </div>
        ))}
      </div>
      )}
    </section>
  );
}
