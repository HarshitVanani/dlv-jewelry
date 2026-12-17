'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** The panel's sections. "soon" ones are built next and show as disabled for now. */
export const SECTIONS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/rates', label: 'Gold rate' },
  { href: '/admin/products', label: 'Products', soon: true },
  { href: '/admin/banners', label: 'Banners & offers', soon: true },
  { href: '/admin/reviews', label: 'Reviews', soon: true },
  { href: '/admin/enquiries', label: 'Enquiries', soon: true },
  { href: '/admin/settings', label: 'Settings', soon: true },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin sections" className="border-t border-white/10 bg-dlv-ink">
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 sm:px-4">
        {SECTIONS.map((s) => {
          const active = s.href === '/admin' ? path === '/admin' : path?.startsWith(s.href);
          return (
            <li key={s.href} className="shrink-0">
              {s.soon ? (
                <span className="inline-flex h-11 items-center px-3 text-[13px] text-white/30" title="Coming next">{s.label}</span>
              ) : (
                <Link href={s.href} aria-current={active ? 'page' : undefined}
                  className={`inline-flex h-11 items-center border-b-2 px-3 text-[13px] transition ${active ? 'border-dlv-gold text-white' : 'border-transparent text-white/65 hover:text-white'}`}>
                  {s.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
