'use server';

import { redirect } from 'next/navigation';
import { adminConfigured, endSession, passwordMatches, requireAdmin, startSession } from '@/lib/server/auth';
import { setSetting } from '@/lib/server/db';
import { DEFAULT_RATES, type RateSettings } from '@/lib/server/rates';

export type FormState = { ok?: boolean; error?: string; message?: string } | null;

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  if (!adminConfigured()) return { error: 'The admin panel is not set up yet (ADMIN_PASSWORD and ADMIN_SECRET).' };
  const pw = String(form.get('password') ?? '');
  if (!passwordMatches(pw)) {
    await new Promise((r) => setTimeout(r, 900)); // slow down guessing
    return { error: 'Wrong password.' };
  }
  await startSession();
  redirect('/admin');
}

export async function logout() {
  await endSession();
  redirect('/admin/login');
}

const num = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? '').replace(/[,₹\s]/g, ''));
  return Number.isFinite(n) ? n : NaN;
};

export async function saveRates(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const mode = form.get('mode') === 'auto' ? 'auto' : 'manual';
  const s: RateSettings = {
    mode,
    manualGold24: num(form.get('manualGold24')),
    manualSilver: num(form.get('manualSilver')),
    premiumGold: num(form.get('premiumGold')) || 0,
    premiumSilver: num(form.get('premiumSilver')) || 0,
  };
  if (!(s.manualGold24 >= 1000 && s.manualGold24 <= 100000)) return { error: '24KT gold rate looks wrong. Enter the rate per gram, e.g. 12943.' };
  if (!(s.manualSilver >= 10 && s.manualSilver <= 5000)) return { error: 'Silver rate looks wrong. Enter the rate per gram, e.g. 170.' };
  if (Math.abs(s.premiumGold) > 5000 || Math.abs(s.premiumSilver) > 500) return { error: 'Store premium looks too large.' };
  try {
    await setSetting('rates', { ...DEFAULT_RATES, ...s });
  } catch {
    return { error: 'Could not save. Check the database connection and try again.' };
  }
  return { ok: true, message: 'Saved. The website shows the new rate within about a minute.' };
}
