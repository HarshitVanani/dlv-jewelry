'use client';

import { useEffect } from 'react';
import Link from 'next/link';

/** Shown when a page fails to load; the rest of the site keeps working. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="min-h-[70vh] grid place-items-center bg-dlv-ivory px-6 pt-28 pb-16 text-center">
      <div>
        <h1 className="font-display text-5xl font-light">Something went wrong</h1>
        <p className="mt-4 font-body text-dlv-muted">Sorry, this part of the page didn’t load. Please try again.</p>
        {error.digest && <p className="mt-2 font-body text-xs text-dlv-muted">Reference: {error.digest}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3 font-body text-[13px] tracking-[0.18em] uppercase">
          <button type="button" onClick={reset} className="inline-flex h-12 items-center bg-dlv-ink px-7 text-dlv-ivory hover:bg-dlv-gold transition">Try again</button>
          <Link href="/" className="inline-flex h-12 items-center border border-dlv-ink/20 px-7 hover:border-dlv-ink transition">Back to the shop</Link>
        </div>
      </div>
    </main>
  );
}
