'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { blockedForDemo, DEMO_MESSAGE } from '@/lib/server/auth';
import { query, setSetting } from '@/lib/server/db';
import { logEvent } from '@/lib/server/log';
import {
  deleteBannerRow, deleteReviewRow, insertBanner, insertReview, setBannerActive, setReviewVisible,
  updateBanner, updateEnquiry, updateReview,
} from '@/lib/server/site';
import { ENQUIRY_STATUSES, parseBanner, parseReview, parseSettings, type EnquiryStatus } from '@/lib/site-content';
import type { FormState } from './actions';

/** Admin changes to settings, banners, reviews and enquiries. Every one is refused for the read-only demo. */

const audit = (action: string, detail: unknown) =>
  query('INSERT INTO admin_log (action, detail) VALUES ($1, $2::jsonb)', [action, JSON.stringify(detail)]).catch(() => {});

const idOf = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : 0;
};

/* ------------------------------------------------------------- settings */

export async function saveStoreSettings(_prev: FormState, form: FormData): Promise<FormState> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  const res = parseSettings((k) => form.get(k));
  if (!res.ok) return { error: res.error };
  try {
    await setSetting('store', res.value);
  } catch {
    return { error: 'Could not save. Check the database connection and try again.' };
  }
  updateTag('site');
  logEvent('settings.save');
  return { ok: true, message: 'Saved. The website uses the new details right away.' };
}

/* ------------------------------------------------------------- banners */

export async function saveBanner(_prev: FormState, form: FormData): Promise<FormState> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  const res = parseBanner((k) => form.get(k));
  if (!res.ok) return { error: res.error };
  const id = idOf(form.get('id'));
  try {
    if (id) await updateBanner(id, res.value);
    else await insertBanner(res.value);
  } catch (e) {
    console.error(e);
    return { error: 'Could not save. Please try again.' };
  }
  await audit(id ? 'banner:edit' : 'banner:add', { id, title: res.value.title });
  updateTag('site');
  revalidatePath('/admin/banners');
  logEvent(id ? 'banner.edit' : 'banner.add', { id });
  return { ok: true, message: id ? 'Banner updated.' : 'Banner added.' };
}

export async function toggleBanner(id: number, active: boolean): Promise<{ error?: string }> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  await setBannerActive(id, active);
  await audit('banner:active', { id, active });
  updateTag('site');
  revalidatePath('/admin/banners');
  return {};
}

export async function deleteBanner(id: number): Promise<{ error?: string }> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  await deleteBannerRow(id);
  await audit('banner:delete', { id });
  updateTag('site');
  revalidatePath('/admin/banners');
  logEvent('banner.delete', { id });
  return {};
}

/* ------------------------------------------------------------- reviews */

export async function saveReview(_prev: FormState, form: FormData): Promise<FormState> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  const res = parseReview((k) => form.get(k));
  if (!res.ok) return { error: res.error };
  const id = idOf(form.get('id'));
  try {
    if (id) await updateReview(id, res.value);
    else await insertReview(res.value);
  } catch (e) {
    console.error(e);
    return { error: 'Could not save. Please try again.' };
  }
  await audit(id ? 'review:edit' : 'review:add', { id, name: res.value.name });
  updateTag('site');
  revalidatePath('/admin/reviews');
  logEvent(id ? 'review.edit' : 'review.add', { id });
  return { ok: true, message: id ? 'Review updated.' : 'Review added. It shows on the website now.' };
}

export async function toggleReview(id: number, visible: boolean): Promise<{ error?: string }> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  await setReviewVisible(id, visible);
  await audit('review:visible', { id, visible });
  updateTag('site');
  revalidatePath('/admin/reviews');
  return {};
}

export async function deleteReview(id: number): Promise<{ error?: string }> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  await deleteReviewRow(id);
  await audit('review:delete', { id });
  updateTag('site');
  revalidatePath('/admin/reviews');
  logEvent('review.delete', { id });
  return {};
}

/* ------------------------------------------------------------- enquiries */

export async function saveEnquiry(_prev: FormState, form: FormData): Promise<FormState> {
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
  const id = idOf(form.get('id'));
  const status = String(form.get('status')) as EnquiryStatus;
  if (!id || !ENQUIRY_STATUSES.includes(status)) return { error: 'Something went wrong. Reload the page and try again.' };
  const note = String(form.get('note') ?? '').trim().slice(0, 1000);
  try {
    await updateEnquiry(id, status, note);
  } catch {
    return { error: 'Could not save. Please try again.' };
  }
  await audit('enquiry:update', { id, status });
  revalidatePath('/admin/enquiries');
  revalidatePath('/admin', 'layout');
  return { ok: true, message: 'Saved.' };
}
