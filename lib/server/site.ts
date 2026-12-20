import 'server-only';
import { createHmac } from 'node:crypto';
import { unstable_cache } from 'next/cache';
import { getSetting, hasDatabase, query } from './db';
import {
  DEFAULT_SETTINGS, type Banner, type BannerInput, type Enquiry, type EnquiryInput, type EnquiryStatus,
  type ReviewInput, type StoreReview, type StoreSettings,
} from '@/lib/site-content';

/**
 * Store settings, banners and reviews for the public site, cached under the
 * "site" tag (every admin change calls updateTag('site')), plus the admin
 * queries for the same tables and the enquiries inbox.
 */

export interface SiteContent {
  settings: StoreSettings;
  banners: Banner[]; // switched on and not yet ended (the browser checks start/end times too)
  reviews: StoreReview[]; // visible ones only
}

type BannerRow = { id: string; kind: string; title: string; body: string; cta_label: string; cta_href: string; starts_at: Date | null; ends_at: Date | null; active: boolean };
type ReviewRow = { id: string; name: string; city: string; rating: number; text: string; piece: string; reviewed_on: string; source: string; visible: boolean };

const iso = (d: Date | string | null) => (d ? new Date(d).toISOString() : null);

const toBanner = (r: BannerRow): Banner => ({
  id: Number(r.id), kind: r.kind === 'card' ? 'card' : 'bar', title: r.title, body: r.body,
  ctaLabel: r.cta_label, ctaHref: r.cta_href, startsAt: iso(r.starts_at), endsAt: iso(r.ends_at), active: r.active,
});

const toReview = (r: ReviewRow): StoreReview => ({
  id: Number(r.id), name: r.name, city: r.city, rating: r.rating, text: r.text, piece: r.piece,
  reviewedOn: r.reviewed_on, source: r.source as StoreReview['source'], visible: r.visible,
});

export const getStoreSettings = () => getSetting<StoreSettings>('store', DEFAULT_SETTINGS);

export const getSiteContent = unstable_cache(
  async (): Promise<SiteContent> => {
    if (!hasDatabase()) return { settings: DEFAULT_SETTINGS, banners: [], reviews: [] };
    try {
      const [settings, banners, reviews] = await Promise.all([
        getStoreSettings(),
        query<BannerRow>(`SELECT * FROM banners WHERE active AND (ends_at IS NULL OR ends_at > now()) ORDER BY sort, id DESC LIMIT 20`),
        query<ReviewRow>(`SELECT * FROM reviews WHERE visible ORDER BY sort, reviewed_on DESC, id DESC LIMIT 24`),
      ]);
      return { settings, banners: banners.map(toBanner), reviews: reviews.map(toReview) };
    } catch {
      return { settings: DEFAULT_SETTINGS, banners: [], reviews: [] }; // database unreachable: keep the shop open
    }
  },
  ['site-v1'],
  { tags: ['site'], revalidate: 300 },
);

/* ------------------------------------------------------------- banners */

export async function listBanners() {
  return (await query<BannerRow>('SELECT * FROM banners ORDER BY sort, id DESC')).map(toBanner);
}

export async function insertBanner(b: BannerInput) {
  const rows = await query<{ id: string }>(
    `INSERT INTO banners (kind, title, body, cta_label, cta_href, starts_at, ends_at, active) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [b.kind, b.title, b.body, b.ctaLabel, b.ctaHref, b.startsAt, b.endsAt, b.active],
  );
  return Number(rows[0].id);
}

export async function updateBanner(id: number, b: BannerInput) {
  await query(
    `UPDATE banners SET kind=$2, title=$3, body=$4, cta_label=$5, cta_href=$6, starts_at=$7, ends_at=$8, active=$9, updated_at=now() WHERE id=$1`,
    [id, b.kind, b.title, b.body, b.ctaLabel, b.ctaHref, b.startsAt, b.endsAt, b.active],
  );
}

export const setBannerActive = (id: number, active: boolean) => query('UPDATE banners SET active=$2, updated_at=now() WHERE id=$1', [id, active]);
export const deleteBannerRow = (id: number) => query('DELETE FROM banners WHERE id=$1', [id]);

/* ------------------------------------------------------------- reviews */

export async function listReviews() {
  return (await query<ReviewRow>('SELECT * FROM reviews ORDER BY sort, reviewed_on DESC, id DESC')).map(toReview);
}

export async function insertReview(r: ReviewInput) {
  const rows = await query<{ id: string }>(
    `INSERT INTO reviews (name, city, rating, text, piece, reviewed_on, source, visible) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [r.name, r.city, r.rating, r.text, r.piece, r.reviewedOn, r.source, r.visible],
  );
  return Number(rows[0].id);
}

export async function updateReview(id: number, r: ReviewInput) {
  await query(
    `UPDATE reviews SET name=$2, city=$3, rating=$4, text=$5, piece=$6, reviewed_on=$7, source=$8, visible=$9, updated_at=now() WHERE id=$1`,
    [id, r.name, r.city, r.rating, r.text, r.piece, r.reviewedOn, r.source, r.visible],
  );
}

export const setReviewVisible = (id: number, visible: boolean) => query('UPDATE reviews SET visible=$2, updated_at=now() WHERE id=$1', [id, visible]);
export const deleteReviewRow = (id: number) => query('DELETE FROM reviews WHERE id=$1', [id]);

/* ------------------------------------------------------------- enquiries */

/** Visitors' IP addresses are never stored: only a keyed hash, to limit repeat sending. */
export function ipHash(ip: string) {
  return createHmac('sha256', process.env.ADMIN_SECRET || 'dlv-enquiry').update(`enquiry:${ip}`).digest('base64url').slice(0, 22);
}

export const ENQUIRY_LIMIT = 5; // per visitor per hour
const memory = new Map<string, number[]>();

/** True if this visitor may send another enquiry now. */
export async function enquiryAllowed(hash: string) {
  if (!hasDatabase()) {
    const recent = (memory.get(hash) ?? []).filter((t) => t > Date.now() - 36e5);
    return recent.length < ENQUIRY_LIMIT;
  }
  const rows = await query<{ n: string }>(`SELECT count(*)::text AS n FROM enquiries WHERE ip_hash=$1 AND at > now() - interval '1 hour'`, [hash]);
  return Number(rows[0]?.n ?? 0) < ENQUIRY_LIMIT;
}

export async function insertEnquiry(e: EnquiryInput, hash: string) {
  if (!hasDatabase()) {
    memory.set(hash, [...(memory.get(hash) ?? []), Date.now()].slice(-20));
    throw new Error('no database');
  }
  const rows = await query<{ id: string }>(
    `INSERT INTO enquiries (source, name, phone, email, message, product_id, details, ip_hash) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [e.source, e.name, e.phone, e.email, e.message, e.productId, e.details, hash],
  );
  return Number(rows[0].id);
}

type EnquiryRow = { id: string; at: Date; source: string; name: string; phone: string; email: string; message: string; product_id: string; details: string; status: string; note: string };
const toEnquiry = (r: EnquiryRow): Enquiry => ({
  id: Number(r.id), at: new Date(r.at).toISOString(), source: r.source as Enquiry['source'], name: r.name, phone: r.phone, email: r.email,
  message: r.message, productId: r.product_id, details: r.details, status: r.status as EnquiryStatus, note: r.note,
});

export async function listEnquiries(status: EnquiryStatus | 'all', limit = 200) {
  const rows = status === 'all'
    ? await query<EnquiryRow>('SELECT * FROM enquiries ORDER BY at DESC LIMIT $1', [limit])
    : await query<EnquiryRow>('SELECT * FROM enquiries WHERE status=$1 ORDER BY at DESC LIMIT $2', [status, limit]);
  return rows.map(toEnquiry);
}

export async function enquiryCounts() {
  if (!hasDatabase()) return { new: 0, contacted: 0, closed: 0 };
  const rows = await query<{ status: string; n: string }>('SELECT status, count(*)::text AS n FROM enquiries GROUP BY status');
  const out = { new: 0, contacted: 0, closed: 0 };
  for (const r of rows) if (r.status in out) out[r.status as EnquiryStatus] = Number(r.n);
  return out;
}

export const updateEnquiry = (id: number, status: EnquiryStatus, note: string) =>
  query('UPDATE enquiries SET status=$2, note=$3, updated_at=now() WHERE id=$1', [id, status, note]);

/** Closed enquiries older than a year are deleted (privacy page says so). */
export const pruneEnquiries = () => query(`DELETE FROM enquiries WHERE status='closed' AND at < now() - interval '365 days'`);

/** The time a server component renders at (kept out of render code so it stays easy to reason about). */
export const renderedAt = () => Date.now();
