'use client';

import { useActionState, useState } from 'react';
import { Check, ExternalLink, Loader2 } from 'lucide-react';
import { saveStoreSettings } from '../../site-actions';
import type { FormState } from '../../actions';
import { normaliseWhatsApp, PLACEHOLDER_WHATSAPP, waLink, type StoreSettings } from '@/lib/site-content';

export default function SettingsForm({ initial }: { initial: StoreSettings }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveStoreSettings, null);
  const [wa, setWa] = useState(initial.whatsapp === PLACEHOLDER_WHATSAPP ? '' : initial.whatsapp);
  const n = normaliseWhatsApp(wa);
  const waOk = n.length >= 11 && n.length <= 15;
  const field = 'mt-1.5 h-12 w-full rounded-lg border border-black/15 bg-white px-4 text-base';
  const card = 'rounded-2xl bg-white p-6 ring-1 ring-black/5';
  const hint = 'mt-1 block text-xs text-dlv-muted';

  return (
    <form action={action} className="mt-8 max-w-3xl space-y-6">
      <div className={card}>
        <p className="font-display text-2xl">WhatsApp and phone</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">WhatsApp number
            <input name="whatsapp" value={wa} onChange={(e) => setWa(e.target.value)} inputMode="tel" placeholder="98765 43210" required className={field} />
            <span className={hint}>
              {wa && waOk ? <>Saved as +{n} · <a href={waLink(n, 'Test message from the DLV admin panel')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-dlv-gold underline-offset-2 hover:underline">test it <ExternalLink className="h-3 w-3" /></a></>
                : 'A 10-digit Indian number gets +91 added.'}
            </span>
          </label>
          <label className="block text-sm">Phone to call <span className="text-dlv-muted">(optional)</span>
            <input name="phone" defaultValue={initial.phone} inputMode="tel" placeholder="+91 261 000 0000" className={field} />
            <span className={hint}>Shown as written, with a tap-to-call link.</span>
          </label>
          <label className="block text-sm sm:col-span-2">Email <span className="text-dlv-muted">(optional)</span>
            <input name="email" type="email" defaultValue={initial.email} placeholder="hello@yourstore.in" className={field} />
          </label>
        </div>
      </div>

      <div className={card}>
        <p className="font-display text-2xl">Showroom</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm sm:col-span-2">Address
            <input name="address" defaultValue={initial.address} maxLength={160} className={field} />
          </label>
          <label className="block text-sm">Opening hours
            <input name="hours" defaultValue={initial.hours} maxLength={80} placeholder="Mon–Sat, 10 am – 7 pm" className={field} />
          </label>
          <label className="block text-sm">Google Maps link <span className="text-dlv-muted">(optional)</span>
            <input name="mapLink" type="url" defaultValue={initial.mapLink} placeholder="https://maps.app.goo.gl/…" className={field} />
          </label>
        </div>
      </div>

      <div className={card}>
        <p className="font-display text-2xl">Links</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">Instagram page <span className="text-dlv-muted">(optional)</span>
            <input name="instagram" type="url" defaultValue={initial.instagram} placeholder="https://instagram.com/…" className={field} />
          </label>
          <label className="block text-sm">Google reviews page <span className="text-dlv-muted">(optional)</span>
            <input name="googleReviews" type="url" defaultValue={initial.googleReviews} placeholder="https://g.page/r/…" className={field} />
            <span className={hint}>Adds “Read all on Google” next to the reviews.</span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending}
          className="inline-flex h-12 items-center gap-2 bg-dlv-ink px-8 text-[13px] tracking-[0.18em] uppercase text-dlv-ivory hover:bg-dlv-gold transition disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Save details
        </button>
        {state?.error && <p role="alert" className="text-sm text-[#a3392b]">{state.error}</p>}
        {state?.ok && <p role="status" className="flex items-center gap-1.5 text-sm text-[#3d6b35]"><Check className="h-4 w-4" /> {state.message}</p>}
      </div>
    </form>
  );
}
