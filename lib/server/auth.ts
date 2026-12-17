import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/**
 * Owner login for /admin. One password (ADMIN_PASSWORD) and a signed session
 * cookie (signed with ADMIN_SECRET). The cookie holds only an expiry time and
 * a signature: no password, nothing readable by page scripts.
 */
const COOKIE = 'dlv_admin';
const DAYS = 7;

function secret() {
  const s = process.env.ADMIN_SECRET;
  if (!s || s.length < 24) throw new Error('ADMIN_SECRET must be set (24+ characters)');
  return s;
}

function sign(payload: string) {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function adminConfigured() {
  return !!process.env.ADMIN_PASSWORD && !!process.env.ADMIN_SECRET && process.env.ADMIN_SECRET.length >= 24;
}

export function passwordMatches(input: string) {
  const real = process.env.ADMIN_PASSWORD ?? '';
  if (!real) return false;
  // compare fixed-length digests so the time taken says nothing about the password
  const h = (v: string) => createHmac('sha256', 'dlv-compare').update(v).digest('hex');
  return safeEqual(h(input), h(real));
}

export async function startSession() {
  const exp = Date.now() + DAYS * 864e5;
  const payload = `v1.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const i = raw.lastIndexOf('.');
  if (i < 0) return false;
  const payload = raw.slice(0, i), sig = raw.slice(i + 1);
  if (!safeEqual(sig, sign(payload))) return false;
  const exp = Number(payload.split('.')[1]);
  return Number.isFinite(exp) && exp > Date.now();
}

/** Use at the top of every admin page and every admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}
