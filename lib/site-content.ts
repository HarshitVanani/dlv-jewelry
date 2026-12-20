/**
 * Store settings, banners, reviews and enquiries: shared types, defaults and
 * validation. Safe for both browser and server (no database code here), so the
 * same rules check a form in the admin panel and the data the server saves.
 */

/* ------------------------------------------------------------- settings */

export interface StoreSettings {
  whatsapp: string; // digits with country code, no "+"
  phone: string; // shown and dialled as typed
  email: string;
  address: string;
  hours: string;
  instagram: string; // https URL or ''
  googleReviews: string; // https URL or ''
  mapLink: string; // https URL or ''
}

export const PLACEHOLDER_WHATSAPP = '910000000000';

export const DEFAULT_SETTINGS: StoreSettings = {
  whatsapp: PLACEHOLDER_WHATSAPP,
  phone: '',
  email: '',
  address: 'Surat, Gujarat, India',
  hours: 'Mon–Sat, 10 am – 7 pm',
  instagram: '',
  googleReviews: '',
  mapLink: '',
};

export const waLink = (number: string, text: string) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const str = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const text = (v: unknown, max: number) => String(v ?? '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);

function httpsUrl(v: string): string | null {
  if (!v) return '';
  try {
    const u = new URL(v);
    return u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** WhatsApp number: keep digits only; a 10-digit Indian mobile gets 91 in front. */
export function normaliseWhatsApp(v: string) {
  let d = v.replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = '91' + d;
  return d;
}

export function parseSettings(get: (k: string) => unknown): Result<StoreSettings> {
  const whatsapp = normaliseWhatsApp(str(get('whatsapp'), 24));
  if (whatsapp.length < 11 || whatsapp.length > 15) return { ok: false, error: 'WhatsApp number looks wrong. Use the full number, e.g. 98765 43210 or +91 98765 43210.' };
  const email = str(get('email'), 120);
  if (email && !EMAIL.test(email)) return { ok: false, error: 'Email address looks wrong.' };
  const phone = str(get('phone'), 24);
  if (phone && phone.replace(/\D/g, '').length < 8) return { ok: false, error: 'Phone number looks too short.' };
  const links: Record<'instagram' | 'googleReviews' | 'mapLink', string> = { instagram: '', googleReviews: '', mapLink: '' };
  for (const k of Object.keys(links) as (keyof typeof links)[]) {
    const u = httpsUrl(str(get(k), 300));
    if (u === null) return { ok: false, error: 'Links must be full web addresses starting with https://' };
    links[k] = u;
  }
  return {
    ok: true,
    value: { whatsapp, phone, email, address: str(get('address'), 160), hours: str(get('hours'), 80), ...links },
  };
}

/* ------------------------------------------------------------- banners */

export type BannerKind = 'bar' | 'card';

export interface Banner {
  id: number;
  kind: BannerKind; // bar: thin strip above the header · card: offer block on the home page
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  startsAt: string | null; // ISO
  endsAt: string | null; // ISO
  active: boolean;
}

export type BannerStatus = 'live' | 'scheduled' | 'ended' | 'off';

export function bannerStatus(b: Pick<Banner, 'active' | 'startsAt' | 'endsAt'>, now = Date.now()): BannerStatus {
  if (!b.active) return 'off';
  if (b.endsAt && Date.parse(b.endsAt) <= now) return 'ended';
  if (b.startsAt && Date.parse(b.startsAt) > now) return 'scheduled';
  return 'live';
}

export const liveBanners = <T extends Banner>(list: T[], now = Date.now()) => list.filter((b) => bannerStatus(b, now) === 'live');

/** A link inside this site ("/try-on", "/#showcase") or a full https address. */
export function safeHref(v: string): string | null {
  if (!v) return '';
  if (/^\/(?!\/)[^\s]*$/.test(v)) return v;
  return httpsUrl(v);
}

/** "2026-12-24T10:00" typed in the admin (India time) → ISO, or null if empty. */
export function istToIso(v: string): string | null | undefined {
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return undefined;
  const t = Date.parse(`${v}:00+05:30`);
  return Number.isFinite(t) ? new Date(t).toISOString() : undefined;
}

/** ISO → "2026-12-24T10:00" in India time, for a datetime-local field. */
export function isoToIst(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(Date.parse(iso) + 330 * 60_000);
  return d.toISOString().slice(0, 16);
}

export type BannerInput = Omit<Banner, 'id'>;

export function parseBanner(get: (k: string) => unknown): Result<BannerInput> {
  const kind: BannerKind = get('kind') === 'card' ? 'card' : 'bar';
  const title = str(get('title'), kind === 'bar' ? 110 : 80);
  if (!title) return { ok: false, error: kind === 'bar' ? 'Write the message for the bar.' : 'Give the offer a title.' };
  const body = kind === 'card' ? text(get('body'), 280) : '';
  const ctaLabel = str(get('ctaLabel'), 32);
  const ctaHref = safeHref(str(get('ctaHref'), 300));
  if (ctaHref === null) return { ok: false, error: 'Button link must start with / (a page on this site) or https://' };
  if (ctaLabel && !ctaHref) return { ok: false, error: 'Add a link for the button, or leave the button text empty.' };
  const startsAt = istToIso(str(get('startsAt'), 20));
  const endsAt = istToIso(str(get('endsAt'), 20));
  if (startsAt === undefined || endsAt === undefined) return { ok: false, error: 'Start or end time looks wrong.' };
  if (startsAt && endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) return { ok: false, error: 'The end time must be after the start time.' };
  const active = get('active') === 'on' || get('active') === 'true' || get('active') === true;
  return { ok: true, value: { kind, title, body, ctaLabel: ctaHref ? ctaLabel || 'See more' : '', ctaHref, startsAt, endsAt, active } };
}

/* ------------------------------------------------------------- reviews */

export const REVIEW_SOURCES = ['Google', 'In store', 'Instagram', 'WhatsApp', 'Other'] as const;
export type ReviewSource = (typeof REVIEW_SOURCES)[number];

export interface StoreReview {
  id: number;
  name: string;
  city: string;
  rating: number;
  text: string;
  piece: string;
  reviewedOn: string; // YYYY-MM
  source: ReviewSource;
  visible: boolean;
}

export type ReviewInput = Omit<StoreReview, 'id'>;

export function parseReview(get: (k: string) => unknown, now = new Date()): Result<ReviewInput> {
  if (get('consent') !== 'on' && get('consent') !== true) return { ok: false, error: 'Only add real reviews the customer agreed to show. Tick the box to confirm.' };
  const name = str(get('name'), 60);
  if (!name) return { ok: false, error: 'Add the customer’s name (first name and initial is fine).' };
  const rating = Math.round(Number(get('rating')));
  if (!(rating >= 1 && rating <= 5)) return { ok: false, error: 'Rating must be 1 to 5 stars.' };
  const body = text(get('text'), 600);
  if (body.length < 10) return { ok: false, error: 'The review text is too short.' };
  const reviewedOn = str(get('reviewedOn'), 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(reviewedOn)) return { ok: false, error: 'Pick the month of the review.' };
  if (reviewedOn > now.toISOString().slice(0, 7)) return { ok: false, error: 'The review month can’t be in the future.' };
  const src = str(get('source'), 20) as ReviewSource;
  return {
    ok: true,
    value: {
      name,
      city: str(get('city'), 40),
      rating,
      text: body,
      piece: str(get('piece'), 60),
      reviewedOn,
      source: REVIEW_SOURCES.includes(src) ? src : 'Other',
      visible: get('visible') !== 'off' && get('visible') !== false,
    },
  };
}

export const reviewMonth = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' });
};

/* ------------------------------------------------------------- enquiries */

export const ENQUIRY_SOURCES = ['piece', 'bag', 'contact', 'builder'] as const;
export type EnquirySource = (typeof ENQUIRY_SOURCES)[number];
export const ENQUIRY_SOURCE_LABEL: Record<EnquirySource, string> = {
  piece: 'Ask about a piece',
  bag: 'Bag',
  contact: 'Callback request',
  builder: 'Custom ring',
};

export const ENQUIRY_STATUSES = ['new', 'contacted', 'closed'] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface EnquiryInput {
  source: EnquirySource;
  name: string;
  phone: string;
  email: string;
  message: string;
  productId: string;
  details: string; // what the visitor was looking at (bag lines, ring design), plain text
}

export interface Enquiry extends EnquiryInput {
  id: number;
  at: string;
  status: EnquiryStatus;
  note: string;
}

export function parseEnquiry(get: (k: string) => unknown): Result<EnquiryInput> {
  const src = str(get('source'), 12) as EnquirySource;
  const source = ENQUIRY_SOURCES.includes(src) ? src : 'contact';
  const name = str(get('name'), 60);
  if (name.length < 2) return { ok: false, error: 'Please tell us your name.' };
  const phone = str(get('phone'), 20);
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) return { ok: false, error: 'Please enter a phone number we can call or WhatsApp, e.g. 98765 43210.' };
  const email = str(get('email'), 120);
  if (email && !EMAIL.test(email)) return { ok: false, error: 'That email address doesn’t look right.' };
  const message = text(get('message'), 1000);
  if (source === 'contact' && message.length < 3) return { ok: false, error: 'Please add a short message.' };
  return {
    ok: true,
    value: {
      source,
      name,
      phone,
      email,
      message,
      productId: str(get('productId'), 48).replace(/[^\w-]/g, ''),
      details: text(get('details'), 1500),
    },
  };
}

/** For the read-only demo: never show real customers' details. */
export function maskName(name: string) {
  return name.split(' ').filter(Boolean).map((w) => w[0] + '•'.repeat(Math.max(2, Math.min(5, w.length - 1)))).join(' ');
}
export function maskPhone(phone: string) {
  const d = phone.replace(/\D/g, '');
  return d.length < 4 ? '•••' : `••••• •${d.slice(-3)}`;
}
export function maskEmail(email: string) {
  if (!email) return '';
  const [u, h] = email.split('@');
  return `${u[0]}•••@${h ?? ''}`;
}
