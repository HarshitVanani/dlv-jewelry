'use client';

import { usePathname } from 'next/navigation';

/** Shows the shop's header, footer and loupe everywhere except the admin panel. */
export default function StoreChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path?.startsWith('/admin')) return null;
  return <>{children}</>;
}
