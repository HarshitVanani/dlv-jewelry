import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/**
 * Owner login for /admin. One password (ADMIN_PASSWORD) and a signed session
 * cookie (signed with ADMIN_SECRET). The cookie holds only an expiry time, a
 * role and a signature: no password, nothing readable by page scripts.
 *
 * Roles: "owner" can change everything; "demo" (when ADMIN_DEMO is set) can open
 * every admin screen but every change is refused on the server.
 */
export type Role = 'owner' | 'demo';
export const DEMO_MESSAGE = 'This is the read-only demo: nothing was changed.';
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

export function demoEnabled() {
  return !!process.env.ADMIN_DEMO && adminConfigured();
}

export async function startSession(role: Role = 'owner') {
  const exp = Date.now() + (role === 'demo' ? 864e5 : DAYS * 864e5);
  const payload = `v2.${exp}.${role}`;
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

/** Who is signed in (null = nobody). */
export async function getRole(): Promise<Role | null> {
  if (!adminConfigured()) return null;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const i = raw.lastIndexOf('.');
  if (i < 0) return null;
  const payload = raw.slice(0, i), sig = raw.slice(i + 1);
  if (!safeEqual(sig, sign(payload))) return null;
  const [v, expS, roleS] = payload.split('.');
  const exp = Number(expS);
  if (!Number.isFinite(exp) || exp <= Date.now()) return null;
  if (v === 'v1') return 'owner';
  if (roleS === 'demo') return demoEnabled() ? 'demo' : null;
  return roleS === 'owner' ? 'owner' : null;
}

/** Signed in (owner or demo): may look at admin screens. */
export async function isAdmin(): Promise<boolean> {
  return (await getRole()) !== null;
}

export async function isOwner(): Promise<boolean> {
  return (await getRole()) === 'owner';
}

/** Use at the top of every admin page: anyone signed in may look. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}

/**
 * Use in every action that changes something. Returns true for the demo login
 * (the caller then refuses with DEMO_MESSAGE); sends strangers to the login page.
 */
export async function blockedForDemo(): Promise<boolean> {
  const role = await getRole();
  if (!role) redirect('/admin/login');
  return role === 'demo';
}
