'use client';

import { useActionState, useId } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { sendEnquiry, type EnquiryState } from '@/app/enquiry-actions';
import { useWhatsApp } from '@/lib/site-context';
import type { EnquirySource } from '@/lib/site-content';

/**
 * Short enquiry form (name, phone, optional email and message). Sends to the
 * admin inbox; WhatsApp stays offered as the quick alternative.
 */
export default function EnquiryForm({
  source, productId = '', details = '', messageLabel = 'Message', messagePlaceholder = '', requireMessage = false,
  whatsappText, submitLabel = 'Send enquiry', className = '',
}: {
  source: EnquirySource;
  productId?: string;
  details?: string;
  messageLabel?: string;
  messagePlaceholder?: string;
  requireMessage?: boolean;
  whatsappText: string;
  submitLabel?: string;
  className?: string;
}) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(sendEnquiry, null);
  const wa = useWhatsApp();
  const id = useId();
  const field = 'mt-1.5 block w-full rounded-md border border-black/15 bg-white px-3 text-base text-dlv-ink placeholder:text-black/35 focus:border-dlv-gold focus:outline-none';

  if (state?.ok) {
    return (
      <div role="status" className={`rounded-xl bg-white p-5 ring-1 ring-black/5 font-body text-sm ${className}`}>
        <p className="flex items-center gap-2 font-display text-2xl text-dlv-ink"><Check className="h-5 w-5 text-[#3d6b35]" /> Thank you</p>
        <p className="mt-2 text-dlv-muted">We have your message and will reply on the number you gave.</p>
        <a href={wa(whatsappText)} target="_blank" rel="noreferrer" className="mt-3 inline-block border-b border-dlv-gold pb-0.5 text-dlv-ink hover:text-dlv-gold">Can’t wait? Message us on WhatsApp</a>
      </div>
    );
  }

  return (
    <form action={action} className={`font-body text-sm ${className}`} aria-label="Enquiry form">
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="details" value={details} />
      {/* honeypot: hidden from people, filled by bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Company <input name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-dlv-ink" htmlFor={`${id}-name`}>Your name
          <input id={`${id}-name`} name="name" required minLength={2} maxLength={60} autoComplete="name" className={`${field} h-11`} />
        </label>
        <label className="block text-dlv-ink" htmlFor={`${id}-phone`}>Phone / WhatsApp
          <input id={`${id}-phone`} name="phone" required type="tel" inputMode="tel" maxLength={20} autoComplete="tel" placeholder="98765 43210" className={`${field} h-11`} />
        </label>
      </div>
      <label className="mt-3 block text-dlv-ink" htmlFor={`${id}-email`}>Email <span className="text-dlv-muted">(optional)</span>
        <input id={`${id}-email`} name="email" type="email" maxLength={120} autoComplete="email" className={`${field} h-11`} />
      </label>
      <label className="mt-3 block text-dlv-ink" htmlFor={`${id}-msg`}>{messageLabel}{!requireMessage && <span className="text-dlv-muted"> (optional)</span>}
        <textarea id={`${id}-msg`} name="message" rows={3} maxLength={1000} required={requireMessage} placeholder={messagePlaceholder} className={`${field} py-2.5 leading-relaxed`} />
      </label>
      {state?.error && <p role="alert" className="mt-3 text-[#a3392b]">{state.error}</p>}
      <button type="submit" disabled={pending}
        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 bg-dlv-ink text-dlv-ivory text-[13px] tracking-[0.18em] uppercase hover:bg-dlv-gold transition disabled:opacity-60">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} {submitLabel}
      </button>
      <p className="mt-2 text-xs text-dlv-muted">We use these details only to reply to you. <a href="/privacy" className="underline underline-offset-2">Privacy</a></p>
    </form>
  );
}
