'use client';

import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSite, useWhatsApp } from '@/lib/site-context';
import EnquiryForm from './EnquiryForm';

/** "Request a callback": the store's details and a general enquiry form. */
export default function ContactSection() {
  const { settings: s } = useSite();
  const wa = useWhatsApp();
  const row = 'flex items-start gap-3 py-3 border-b border-black/10';
  return (
    <section id="contact" className="bg-dlv-silk px-5 sm:px-10 py-20 sm:py-24 scroll-mt-24">
      <div className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[1fr_480px]">
        <div>
          <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">Talk to us</p>
          <h2 className="font-display mt-4 text-[clamp(38px,5vw,60px)] font-light leading-[1.0]">Request a callback</h2>
          <p className="mt-5 max-w-md font-body text-dlv-muted leading-relaxed">A question about sizing, a piece you saw, or a budget you have in mind? Leave your number and the store will call or WhatsApp you.</p>
          <ul className="mt-8 max-w-md font-body text-sm text-dlv-ink">
            {s.address && <li className={row}><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-dlv-gold" />{s.mapLink ? <a href={s.mapLink} target="_blank" rel="noopener" className="hover:text-dlv-gold">{s.address}</a> : s.address}</li>}
            {s.hours && <li className={row}><Clock className="mt-0.5 h-4 w-4 shrink-0 text-dlv-gold" />{s.hours}</li>}
            {s.phone && <li className={row}><Phone className="mt-0.5 h-4 w-4 shrink-0 text-dlv-gold" /><a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`} className="hover:text-dlv-gold">{s.phone}</a></li>}
            {s.email && <li className={row}><Mail className="mt-0.5 h-4 w-4 shrink-0 text-dlv-gold" /><a href={`mailto:${s.email}`} className="hover:text-dlv-gold">{s.email}</a></li>}
            <li className={row}><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-dlv-gold" /><a href={wa('Hello DLV, I have a question about your jewellery.')} target="_blank" rel="noopener" className="hover:text-dlv-gold">Message us on WhatsApp</a></li>
          </ul>
        </div>
        <div className="rounded-2xl bg-dlv-ivory p-6 sm:p-8 ring-1 ring-black/5 shadow-[0_24px_60px_-40px_rgba(60,40,10,0.45)]">
          <EnquiryForm source="contact" requireMessage messageLabel="How can we help?" messagePlaceholder="I’m looking for…" submitLabel="Request a callback"
            whatsappText="Hello DLV, I have a question about your jewellery." />
        </div>
      </div>
    </section>
  );
}
