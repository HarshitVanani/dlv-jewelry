'use server';

import { redirect } from 'next/navigation';
import { adminConfigured, blockedForDemo, DEMO_MESSAGE, demoEnabled, endSession, passwordMatches, startSession } from '@/lib/server/auth';
import { clearFailures, clientIp, lockedFor, recordFailure } from '@/lib/server/ratelimit';
import { logEvent } from '@/lib/server/log';
import { setSetting } from '@/lib/server/db';
import { DEFAULT_RATES, type RateSettings } from '@/lib/server/rates';

export type FormState = { ok?: boolean; error?: string; message?: string } | null;

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  if (!adminConfigured()) return { error: 'The admin panel is not set up yet (ADMIN_PASSWORD and ADMIN_SECRET).' };
  const ip = await clientIp();
  const wait = await lockedFor(ip).catch(() => 0);
  if (wait) {
    logEvent('login.blocked', { ip });
    return { error: `Too many wrong passwords. Try again in ${wait} minute${wait > 1 ? 's' : ''}.` };
  }
  const pw = String(form.get('password') ?? '');
  if (!passwordMatches(pw)) {
    await recordFailure(ip).catch(() => {});
    logEvent('login.failed', { ip });
    await new Promise((r) => setTimeout(r, 900)); // slow down guessing
    return { error: 'Wrong password.' };
  }
  await clearFailures(ip).catch(() => {});
  logEvent('login.ok', { ip, role: 'owner' });
  await startSession('owner');
  redirect('/admin');
}

/** Read-only demo of the admin panel (only when ADMIN_DEMO is set). */
export async function demoLogin() {
  if (!demoEnabled()) redirect('/admin/login');
  logEvent('login.ok', { ip: await clientIp(), role: 'demo' });
  await startSession('demo');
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
  if (await blockedForDemo()) return { error: DEMO_MESSAGE };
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
