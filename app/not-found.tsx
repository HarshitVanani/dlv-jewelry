import Link from 'next/link';

export const metadata = { title: 'Page not found | DLV Jewellery' };

export default function NotFound() {
  return (
    <main className="min-h-[70vh] grid place-items-center bg-dlv-ivory px-6 pt-[calc(7rem+var(--bar-h,0px))] pb-16 text-center">
      <div>
        <p className="font-body text-[11px] tracking-[0.4em] uppercase text-dlv-gold">404</p>
        <h1 className="mt-3 font-display text-5xl font-light">This page isn’t in the showcase</h1>
        <p className="mt-4 font-body text-dlv-muted">The link may be old, or the piece may have been taken off the website.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 font-body text-[13px] tracking-[0.18em] uppercase">
          <Link href="/" className="inline-flex h-12 items-center bg-dlv-ink px-7 text-dlv-ivory hover:bg-dlv-gold transition">Back to the shop</Link>
          <Link href="/try-on" className="inline-flex h-12 items-center border border-dlv-ink/20 px-7 hover:border-dlv-ink transition">Try something on</Link>
        </div>
      </div>
    </main>
  );
}
