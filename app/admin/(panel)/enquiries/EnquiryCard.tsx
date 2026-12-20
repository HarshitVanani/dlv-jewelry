'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Check, Loader2, Mail, MessageCircle, Phone } from 'lucide-react';
import { saveEnquiry } from '../../site-actions';
import type { FormState } from '../../actions';
import { ENQUIRY_SOURCE_LABEL, ENQUIRY_STATUSES, normaliseWhatsApp, waLink, type Enquiry } from '@/lib/site-content';

const LABEL = { new: 'New', contacted: 'Contacted', closed: 'Closed' } as const;
const TONE = { new: 'bg-[#f3ead7] text-[#7a5b27]', contacted: 'bg-[#e3ecf3] text-[#2c4f6b]', closed: 'bg-black/5 text-dlv-muted' } as const;

export default function EnquiryCard({ e, demo }: { e: Enquiry; demo: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveEnquiry, null);
  const at = new Date(e.at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const first = e.name.split(' ')[0];
  const wa = waLink(normaliseWhatsApp(e.phone), `Hello ${first}, this is DLV Jewellery replying to your enquiry${e.productId ? ` about ${e.productId.toUpperCase()}` : ''}.`);
  const btn = 'inline-flex h-9 items-center gap-1.5 rounded-full border border-black/10 px-3 text-xs hover:border-black/30';

  return (
    <li className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-full px-2.5 py-1 ${TONE[e.status]}`}>{LABEL[e.status]}</span>
            <span className="rounded-full bg-dlv-ink/5 px-2.5 py-1">{ENQUIRY_SOURCE_LABEL[e.source]}</span>
            <span className="text-dlv-muted">{at}</span>
          </div>
          <p className="mt-2 font-display text-2xl leading-tight">{e.name}</p>
          <p className="mt-0.5 text-sm text-dlv-muted">{e.phone}{e.email && ` · ${e.email}`}</p>
        </div>
        {!demo && (
          <div className="flex flex-wrap gap-1.5">
            <a href={wa} target="_blank" rel="noreferrer" className={btn}><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a>
            <a href={`tel:${e.phone.replace(/[^\d+]/g, '')}`} className={btn}><Phone className="h-3.5 w-3.5" /> Call</a>
            {e.email && <a href={`mailto:${e.email}?subject=${encodeURIComponent('Your enquiry at DLV Jewellery')}`} className={btn}><Mail className="h-3.5 w-3.5" /> Email</a>}
          </div>
        )}
      </div>
      {e.message && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{e.message}</p>}
      {(e.details || e.productId) && (
        <div className="mt-3 rounded-xl bg-dlv-silk/50 p-3 text-xs leading-relaxed text-dlv-ink/80">
          {e.productId && <p>Piece: <Link href={`/admin/products/${encodeURIComponent(e.productId)}`} className="uppercase underline underline-offset-2">{e.productId}</Link></p>}
          {e.details && <p className="whitespace-pre-line">{e.details}</p>}
        </div>
      )}
      <form action={action} className="mt-4 flex flex-wrap items-end gap-3 border-t border-black/5 pt-4">
        <input type="hidden" name="id" value={e.id} />
        <label className="text-xs text-dlv-muted">Status
          <select name="status" defaultValue={e.status} className="mt-1 block h-10 rounded-lg border border-black/15 bg-white px-2 text-sm text-dlv-ink">
            {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
          </select>
        </label>
        <label className="min-w-[200px] flex-1 text-xs text-dlv-muted">Note for yourself
          <input name="note" defaultValue={e.note} maxLength={1000} placeholder="Called, sending photos tomorrow…" className="mt-1 block h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-dlv-ink" />
        </label>
        <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-dlv-ink px-4 text-xs text-dlv-ivory hover:bg-dlv-gold disabled:opacity-60">
          {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save
        </button>
        {state?.ok && <span role="status" className="flex items-center gap-1 text-xs text-[#3d6b35]"><Check className="h-3.5 w-3.5" /> Saved</span>}
        {state?.error && <span role="alert" className="text-xs text-[#a3392b]">{state.error}</span>}
      </form>
    </li>
  );
}
