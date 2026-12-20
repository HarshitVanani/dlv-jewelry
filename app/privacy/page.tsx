import Link from 'next/link';

export const metadata = { title: 'Privacy | DLV Jewellery', description: 'What this concept storefront does and does not collect.' };

export default function Privacy() {
  return (
    <main className="bg-dlv-ivory px-6 pt-[calc(8rem+var(--bar-h,0px))] pb-20">
      <article className="mx-auto max-w-2xl font-body text-[15px] leading-relaxed text-dlv-ink/85">
        <p className="text-[11px] tracking-[0.4em] uppercase text-dlv-gold">Privacy</p>
        <h1 className="mt-3 font-display text-5xl font-light text-dlv-ink">Your privacy</h1>
        <p className="mt-6">
          This website is an <b>unofficial concept storefront</b> built as a portfolio project. Products, photos and prices are
          samples. It is not affiliated with Dev Labtech Venture Ltd.
        </p>
        <h2 className="mt-10 font-display text-3xl">Camera try-on</h2>
        <p className="mt-3">
          The virtual try-on runs entirely in your browser. The camera picture and any photo you choose are processed on your
          device and are never uploaded or stored. You can stop the camera at any time.
        </p>
        <h2 className="mt-10 font-display text-3xl">Bag and messages</h2>
        <p className="mt-3">
          Your bag is kept in your own browser. Nothing is sent until you press a WhatsApp button, which opens WhatsApp with a
          ready message; what you send there is handled by WhatsApp.
        </p>
        <h2 className="mt-10 font-display text-3xl">Enquiry forms</h2>
        <p className="mt-3">
          If you send an enquiry or ask for a callback, we keep what you typed (name, phone, optional email and message) and
          the piece or design you asked about, only to reply to you. Your network address is not stored: only a one-way code
          made from it, to stop the same visitor sending too many messages in an hour. Closed enquiries are deleted after a
          year. To have yours removed sooner, ask us on WhatsApp.
        </p>
        <h2 className="mt-10 font-display text-3xl">Analytics</h2>
        <p className="mt-3">
          Visits are counted with Vercel Web Analytics and Speed Insights, which use no cookies and do not identify you.
        </p>
        <h2 className="mt-10 font-display text-3xl">Admin</h2>
        <p className="mt-3">
          The admin area uses one sign-in cookie for the shop owner (or the read-only demo). Failed sign-in attempts are kept
          for up to a day, by network address, to block password guessing.
        </p>
        <p className="mt-10"><Link href="/" className="border-b border-dlv-gold pb-0.5 hover:text-dlv-gold">Back to the shop</Link></p>
      </article>
    </main>
  );
}
