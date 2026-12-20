'use server';

import { parseEnquiry } from '@/lib/site-content';
import { clientIp } from '@/lib/server/ratelimit';
import { enquiryAllowed, insertEnquiry, ipHash, pruneEnquiries } from '@/lib/server/site';
import { logEvent } from '@/lib/server/log';

export type EnquiryState = { ok?: boolean; error?: string } | null;

/** Public: a visitor sends an enquiry from the site. Lands in Admin → Enquiries. */
export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // bots fill every field; people never see this one
  if (String(form.get('company') ?? '').trim()) {
    logEvent('enquiry.honeypot');
    return { ok: true };
  }
  const parsed = parseEnquiry((k) => form.get(k));
  if (!parsed.ok) return { error: parsed.error };
  const hash = ipHash(await clientIp());
  try {
    if (!(await enquiryAllowed(hash))) {
      logEvent('enquiry.limited');
      return { error: 'You’ve sent several messages in the last hour. Please message us on WhatsApp instead.' };
    }
    const id = await insertEnquiry(parsed.value, hash);
    logEvent('enquiry.new', { id, source: parsed.value.source });
    if (id % 50 === 0) await pruneEnquiries().catch(() => {});
    return { ok: true };
  } catch (e) {
    console.error('enquiry failed', e);
    return { error: 'We couldn’t send that just now. Please message us on WhatsApp instead.' };
  }
}
