import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink, LogOut } from 'lucide-react';
import { getRole, requireAdmin } from '@/lib/server/auth';
import { logout } from '../actions';
import AdminNav from './AdminNav';
import { enquiryCounts } from '@/lib/server/site';

export const metadata: Metadata = { title: 'Admin | DLV Jewellery', robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const demo = (await getRole()) === 'demo';
  const fresh = (await enquiryCounts().catch(() => null))?.new ?? 0;
  return (
    <div className="min-h-screen bg-[#f4efe7] text-dlv-ink font-body">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-dlv-ink text-dlv-ivory">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/admin" className="leading-none">
            <span className="font-display text-xl font-semibold tracking-[0.08em]">DLV</span>
            <span className="ml-2 text-[10px] tracking-[0.35em] text-dlv-champagne">ADMIN</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link href="/" target="_blank" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs text-white/75 hover:text-white">
              <ExternalLink className="h-3.5 w-3.5" /> <span className="hidden sm:inline">View site</span>
            </Link>
            <form action={logout}>
              <button type="submit" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs text-white/75 hover:text-white">
                <LogOut className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </div>
        <AdminNav newEnquiries={fresh} />
        {demo && (
          <p role="status" className="bg-dlv-champagne px-4 py-2 text-center text-[13px] text-dlv-ink">
            Read-only demo: look around freely. Saving, importing and deleting are switched off.
          </p>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10">{children}</main>
    </div>
  );
}
