import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { adminConfigured, demoEnabled, isAdmin } from '@/lib/server/auth';
import { demoLogin } from '../actions';
import { hasDatabase } from '@/lib/server/db';
import LoginForm from './LoginForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Admin login | DLV Jewellery', robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect('/admin');
  const ready = adminConfigured() && hasDatabase();
  return (
    <main className="min-h-screen grid place-items-center bg-dlv-ink px-5 py-16">
      <div className="w-full max-w-sm">
        <p className="text-center font-display text-4xl font-semibold tracking-[0.08em] text-dlv-ivory">DLV</p>
        <p className="text-center font-body text-[10px] tracking-[0.4em] text-dlv-champagne mt-1">JEWELLERY · ADMIN</p>
        <div className="mt-10 rounded-2xl bg-dlv-ivory p-7 shadow-2xl">
          {ready ? (
            <LoginForm />
          ) : (
            <div className="font-body text-sm leading-relaxed">
              <p className="font-display text-2xl">Almost ready</p>
              <p className="mt-2 text-dlv-muted">The admin panel needs a few settings in Vercel before it can open:</p>
              <ul className="mt-3 list-disc pl-5 text-dlv-muted space-y-1">
                {!process.env.ADMIN_PASSWORD && <li><code>ADMIN_PASSWORD</code></li>}
                {!(process.env.ADMIN_SECRET && process.env.ADMIN_SECRET.length >= 24) && <li><code>ADMIN_SECRET</code> (24+ characters)</li>}
                {!hasDatabase() && <li>A connected Neon database</li>}
              </ul>
            </div>
          )}
        </div>
        {ready && demoEnabled() && (
          <form action={demoLogin} className="mt-5 text-center font-body">
            <p className="text-sm text-dlv-ivory/70">Just looking around?</p>
            <button type="submit" className="mt-2 inline-flex h-11 items-center rounded-full border border-dlv-champagne/60 px-6 text-[13px] tracking-[0.12em] uppercase text-dlv-champagne hover:bg-dlv-champagne hover:text-dlv-ink transition">
              Open the read-only demo
            </button>
            <p className="mt-2 text-xs text-dlv-ivory/65">See every admin screen. Nothing you do there is saved.</p>
          </form>
        )}
      </div>
    </main>
  );
}
