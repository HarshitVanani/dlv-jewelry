'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** The panel's sections. */
export const SECTIONS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/rates', label: 'Gold rate' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/enquiries', label: 'Enquiries' },
  { href: '/admin/banners', label: 'Banners & offers' },
  { href: '/admin/reviews', label: 'Reviews' },
  { href: '/admin/settings', label: 'Settings' },
];

export default function AdminNav({ newEnquiries = 0 }: { newEnquiries?: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin sections" className="border-t border-white/10 bg-dlv-ink">
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 sm:px-4">
        {SECTIONS.map((s) => {
          const active = s.href === '/admin' ? path === '/admin' : path?.startsWith(s.href);
          return (
            <li key={s.href} className="shrink-0">
              <Link href={s.href} aria-current={active ? 'page' : undefined}
                className={`inline-flex h-11 items-center gap-1.5 border-b-2 px-3 text-[13px] transition ${active ? 'border-dlv-gold text-white' : 'border-transparent text-white/65 hover:text-white'}`}>
                {s.label}
                {s.href === '/admin/enquiries' && newEnquiries > 0 && (
                  <span className="min-w-5 rounded-full bg-dlv-champagne px-1.5 text-[11px] leading-5 text-dlv-ink" aria-label={`${newEnquiries} new`}>{newEnquiries}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
