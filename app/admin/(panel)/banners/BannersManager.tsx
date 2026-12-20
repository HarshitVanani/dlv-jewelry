'use client';

import { useActionState, useState, useTransition } from 'react';
import { Check, Loader2, Megaphone, Pencil, Plus, Trash2, X } from 'lucide-react';
import { deleteBanner, saveBanner, toggleBanner } from '../../site-actions';
import type { FormState } from '../../actions';
import { bannerStatus, isoToIst, type Banner, type BannerKind, type BannerStatus } from '@/lib/site-content';

const STATUS: Record<BannerStatus, [string, string]> = {
  live: ['Live now', 'bg-[#e7f0e3] text-[#2f5a28]'],
  scheduled: ['Scheduled', 'bg-[#f3ead7] text-[#7a5b27]'],
  ended: ['Ended', 'bg-black/5 text-dlv-muted'],
  off: ['Paused', 'bg-black/5 text-dlv-muted'],
};

const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : null;

export default function BannersManager({ banners, now }: { banners: Banner[]; now: number }) {
  const [editing, setEditing] = useState<Banner | 'new' | null>(null);
  const [busy, start] = useTransition();
  const run = (fn: () => Promise<{ error?: string }>) => start(async () => { const r = await fn(); if (r.error) alert(r.error); });

  return (
    <div className="mt-8 space-y-4">
      {editing === null && (
        <button type="button" onClick={() => setEditing('new')} className="inline-flex h-11 items-center gap-2 rounded-full bg-dlv-ink px-5 text-sm text-dlv-ivory hover:bg-dlv-gold">
          <Plus className="h-4 w-4" /> New banner or offer
        </button>
      )}
      {editing !== null && <BannerEditor key={editing === 'new' ? 'new' : editing.id} banner={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}

      {banners.length === 0 && editing === null && (
        <div className="rounded-2xl border border-dashed border-black/15 p-10 text-center text-sm text-dlv-muted">
          <Megaphone className="mx-auto h-6 w-6 text-dlv-gold" />
          <p className="mt-3">No banners yet. Try a message bar such as “Free resizing within 30 days”, or an offer card for a festival.</p>
        </div>
      )}

      <ul className="space-y-3">
        {banners.map((b) => {
          const st = bannerStatus(b, now);
          return (
            <li key={b.id} className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`rounded-full px-2.5 py-1 ${STATUS[st][1]}`}>{STATUS[st][0]}</span>
                    <span className="rounded-full bg-dlv-ink/5 px-2.5 py-1">{b.kind === 'bar' ? 'Message bar' : 'Offer card'}</span>
                    <span className="text-dlv-muted">
                      {b.startsAt || b.endsAt ? `${when(b.startsAt) ?? 'Now'} → ${when(b.endsAt) ?? 'no end'}` : 'Always on'}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-2xl leading-tight">{b.title}</p>
                  {b.body && <p className="mt-1 line-clamp-2 text-sm text-dlv-muted">{b.body}</p>}
                  {b.ctaHref && <p className="mt-1 text-xs text-dlv-muted">Button: {b.ctaLabel} → {b.ctaHref}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" disabled={busy} onClick={() => run(() => toggleBanner(b.id, !b.active))}
                    className="h-9 rounded-full border border-black/10 px-3 text-xs hover:border-black/30 disabled:opacity-50">{b.active ? 'Pause' : 'Switch on'}</button>
                  <button type="button" aria-label={`Edit ${b.title}`} onClick={() => setEditing(b)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5"><Pencil className="h-4 w-4" /></button>
                  <button type="button" aria-label={`Delete ${b.title}`} disabled={busy}
                    onClick={() => confirm(`Delete “${b.title}”? This can’t be undone.`) && run(() => deleteBanner(b.id))}
                    className="grid h-9 w-9 place-items-center rounded-full text-[#a3392b] hover:bg-[#a3392b]/10 disabled:opacity-50"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function BannerEditor({ banner, onClose }: { banner: Banner | null; onClose: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveBanner, null);
  const [kind, setKind] = useState<BannerKind>(banner?.kind ?? 'bar');
  const [title, setTitle] = useState(banner?.title ?? '');
  const [body, setBody] = useState(banner?.body ?? '');
  const [ctaLabel, setCtaLabel] = useState(banner?.ctaLabel ?? '');
  const [ctaHref, setCtaHref] = useState(banner?.ctaHref ?? '');
  const field = 'mt-1.5 h-11 w-full rounded-lg border border-black/15 bg-white px-3 text-base';

  if (state?.ok) {
    return (
      <div role="status" className="flex items-center justify-between gap-3 rounded-2xl bg-[#e7f0e3] px-5 py-4 text-sm text-[#2f5a28]">
        <span className="flex items-center gap-2"><Check className="h-4 w-4" /> {state.message}</span>
        <button type="button" onClick={onClose} className="h-9 rounded-full bg-white px-4 text-dlv-ink">Done</button>
      </div>
    );
  }

  return (
    <form action={action} className="rounded-2xl bg-white p-6 ring-1 ring-dlv-gold/40">
      <div className="flex items-center justify-between">
        <p className="font-display text-2xl">{banner ? 'Edit banner' : 'New banner or offer'}</p>
        <button type="button" aria-label="Close" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5"><X className="h-4 w-4" /></button>
      </div>
      {banner && <input type="hidden" name="id" value={banner.id} />}
      <input type="hidden" name="kind" value={kind} />
      <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Type">
        {([['bar', 'Message bar', 'One line along the top of every page.'], ['card', 'Offer card', 'A large block under the hero on the home page.']] as const).map(([k, t, d]) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
            className={`rounded-xl border p-4 text-left transition ${kind === k ? 'border-dlv-gold bg-dlv-gold/5' : 'border-black/10'}`}>
            <span className="flex items-center gap-2 font-medium">{kind === k && <Check className="h-4 w-4 text-dlv-gold" />}{t}</span>
            <span className="mt-1 block text-xs text-dlv-muted">{d}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2">{kind === 'bar' ? 'Message' : 'Title'}
          <input name="title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={kind === 'bar' ? 110 : 80}
            placeholder={kind === 'bar' ? 'Free resizing within 30 days of delivery' : 'Diwali: 20% off making charges'} className={field} />
        </label>
        {kind === 'card' && (
          <label className="block text-sm sm:col-span-2">Details
            <textarea name="body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={280} rows={3}
              placeholder="On every ring and pendant. Mention this offer when you order." className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3 py-2.5 text-base" />
          </label>
        )}
        <label className="block text-sm">Button text <span className="text-dlv-muted">(optional)</span>
          <input name="ctaLabel" value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} maxLength={32} placeholder="See rings" className={field} />
        </label>
        <label className="block text-sm">Button link
          <input name="ctaHref" value={ctaHref} onChange={(e) => setCtaHref(e.target.value)} maxLength={300} placeholder="/#showcase or https://…" className={field} />
        </label>
        <label className="block text-sm">Starts <span className="text-dlv-muted">(India time, empty = now)</span>
          <input name="startsAt" type="datetime-local" defaultValue={isoToIst(banner?.startsAt ?? null)} className={field} />
        </label>
        <label className="block text-sm">Ends <span className="text-dlv-muted">(empty = until you pause it)</span>
          <input name="endsAt" type="datetime-local" defaultValue={isoToIst(banner?.endsAt ?? null)} className={field} />
        </label>
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={banner?.active ?? true} className="h-4 w-4 accent-[#7a5b27]" /> Switched on
      </label>

      <p className="mt-6 text-[11px] tracking-[0.3em] uppercase text-dlv-muted">Preview</p>
      {kind === 'bar' ? (
        <div className="mt-2 flex h-9 items-center justify-center rounded-md bg-dlv-ink px-4 text-[12.5px] text-dlv-ivory">
          <span className="truncate">{title || 'Your message'}{ctaHref && <span className="ml-2 border-b border-dlv-champagne text-dlv-champagne">{ctaLabel || 'See more'} →</span>}</span>
        </div>
      ) : (
        <div className="mt-2 rounded-2xl bg-dlv-ink px-6 py-7 text-dlv-ivory">
          <p className="text-[10px] tracking-[0.4em] uppercase text-dlv-champagne">Offer</p>
          <p className="font-display mt-2 text-3xl font-light">{title || 'Offer title'}</p>
          {body && <p className="mt-2 whitespace-pre-line text-sm text-dlv-ivory/75">{body}</p>}
          {ctaHref && <span className="mt-4 inline-block border border-dlv-champagne/60 px-4 py-2 text-[11px] tracking-[0.2em] uppercase text-dlv-champagne">{ctaLabel || 'See more'} →</span>}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending}
          className="inline-flex h-12 items-center gap-2 bg-dlv-ink px-8 text-[13px] tracking-[0.18em] uppercase text-dlv-ivory hover:bg-dlv-gold transition disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} {banner ? 'Save changes' : 'Add'}
        </button>
        {state?.error && <p role="alert" className="text-sm text-[#a3392b]">{state.error}</p>}
      </div>
    </form>
  );
}
