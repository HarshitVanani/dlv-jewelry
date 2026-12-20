'use client';

import { useActionState, useState, useTransition } from 'react';
import { Check, Eye, EyeOff, Loader2, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { deleteReview, saveReview, toggleReview } from '../../site-actions';
import type { FormState } from '../../actions';
import { REVIEW_SOURCES, reviewMonth, type StoreReview } from '@/lib/site-content';

const Stars = ({ n }: { n: number }) => (
  <span className="flex text-dlv-gold" role="img" aria-label={`${n} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < n ? 'fill-current' : 'opacity-25'}`} />)}
  </span>
);

export default function ReviewsManager({ reviews }: { reviews: StoreReview[] }) {
  const [editing, setEditing] = useState<StoreReview | 'new' | null>(null);
  const [busy, start] = useTransition();
  const run = (fn: () => Promise<{ error?: string }>) => start(async () => { const r = await fn(); if (r.error) alert(r.error); });

  return (
    <div className="mt-8 space-y-4">
      {editing === null && (
        <button type="button" onClick={() => setEditing('new')} className="inline-flex h-11 items-center gap-2 rounded-full bg-dlv-ink px-5 text-sm text-dlv-ivory hover:bg-dlv-gold">
          <Plus className="h-4 w-4" /> Add a review
        </button>
      )}
      {editing !== null && <ReviewEditor key={editing === 'new' ? 'new' : editing.id} review={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}

      <ul className="grid gap-3 md:grid-cols-2">
        {reviews.map((r) => (
          <li key={r.id} className={`rounded-2xl bg-white p-5 ring-1 ring-black/5 ${r.visible ? '' : 'opacity-60'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-dlv-muted"><Stars n={r.rating} /> {r.source} · {reviewMonth(r.reviewedOn)}{!r.visible && ' · hidden'}</div>
                <p className="mt-2 text-sm leading-relaxed">“{r.text}”</p>
                <p className="mt-2 text-xs text-dlv-muted">{r.name}{r.city && `, ${r.city}`}{r.piece && ` · ${r.piece}`}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <button type="button" disabled={busy} aria-label={r.visible ? `Hide review by ${r.name}` : `Show review by ${r.name}`} title={r.visible ? 'Hide from website' : 'Show on website'}
                  onClick={() => run(() => toggleReview(r.id, !r.visible))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 disabled:opacity-50">
                  {r.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button type="button" aria-label={`Edit review by ${r.name}`} onClick={() => setEditing(r)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5"><Pencil className="h-4 w-4" /></button>
                <button type="button" disabled={busy} aria-label={`Delete review by ${r.name}`}
                  onClick={() => confirm(`Delete the review by ${r.name}?`) && run(() => deleteReview(r.id))}
                  className="grid h-9 w-9 place-items-center rounded-full text-[#a3392b] hover:bg-[#a3392b]/10 disabled:opacity-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReviewEditor({ review, onClose }: { review: StoreReview | null; onClose: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveReview, null);
  const [rating, setRating] = useState(review?.rating ?? 5);
  const field = 'mt-1.5 h-11 w-full rounded-lg border border-black/15 bg-white px-3 text-base';
  const thisMonth = new Date().toISOString().slice(0, 7);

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
        <p className="font-display text-2xl">{review ? 'Edit review' : 'Add a review'}</p>
        <button type="button" aria-label="Close" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5"><X className="h-4 w-4" /></button>
      </div>
      {review && <input type="hidden" name="id" value={review.id} />}
      <input type="hidden" name="rating" value={rating} />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">Customer name
          <input name="name" defaultValue={review?.name} required maxLength={60} placeholder="Priya S." className={field} />
        </label>
        <label className="block text-sm">City <span className="text-dlv-muted">(optional)</span>
          <input name="city" defaultValue={review?.city} maxLength={40} placeholder="Surat" className={field} />
        </label>
        <div className="text-sm">
          <span>Rating</span>
          <div className="mt-1.5 flex h-11 items-center gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)} className="grid h-10 w-10 place-items-center text-dlv-gold">
                <Star className={`h-6 w-6 ${n <= rating ? 'fill-current' : 'opacity-30'}`} />
              </button>
            ))}
          </div>
        </div>
        <label className="block text-sm">Piece bought <span className="text-dlv-muted">(optional)</span>
          <input name="piece" defaultValue={review?.piece} maxLength={60} placeholder="Solitaire ring" className={field} />
        </label>
        <label className="block text-sm sm:col-span-2">Review, in the customer’s words
          <textarea name="text" defaultValue={review?.text} required minLength={10} maxLength={600} rows={4} className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3 py-2.5 text-base" />
        </label>
        <label className="block text-sm">Where it was posted
          <select name="source" defaultValue={review?.source ?? 'Google'} className={field}>
            {REVIEW_SOURCES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block text-sm">Month
          <input name="reviewedOn" type="month" defaultValue={review?.reviewedOn ?? thisMonth} max={thisMonth} required className={field} />
        </label>
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" name="visible" value="on" defaultChecked={review?.visible ?? true} className="h-4 w-4 accent-[#7a5b27]" /> Show on the website
      </label>
      <input type="hidden" name="visible" value="off" />
      <label className="mt-3 flex items-start gap-2 rounded-lg bg-dlv-gold/5 p-3 text-sm">
        <input type="checkbox" name="consent" required defaultChecked={!!review} className="mt-0.5 h-4 w-4 accent-[#7a5b27]" />
        <span>This is a real review, copied as written, and the customer agreed to it being shown here.</span>
      </label>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending}
          className="inline-flex h-12 items-center gap-2 bg-dlv-ink px-8 text-[13px] tracking-[0.18em] uppercase text-dlv-ivory hover:bg-dlv-gold transition disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} {review ? 'Save changes' : 'Add review'}
        </button>
        {state?.error && <p role="alert" className="text-sm text-[#a3392b]">{state.error}</p>}
      </div>
    </form>
  );
}
