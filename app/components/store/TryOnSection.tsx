import Link from 'next/link';
import { Camera, ShieldCheck } from 'lucide-react';
import { sampleById, renderSrc } from '@/lib/catalog';

/** Home-page entry to the virtual try-on: pick a type and the camera opens. */
const TILES = [
  { m: 'ring', label: 'Rings', line: 'On any finger', product: 'rg-halo-round' },
  { m: 'earrings', label: 'Earrings', line: 'Turn to see both', product: 'er-drops-pear' },
  { m: 'necklace', label: 'Pendants', line: 'On your neckline', product: 'pd-halo-round' },
  { m: 'bracelet', label: 'Bracelets', line: 'Round your wrist', product: 'br-tennis-classic' },
];

export default function TryOnSection() {
  return (
    <section id="try-on" className="bg-dlv-ink text-dlv-ivory py-20 sm:py-28 px-6 sm:px-10 overflow-hidden">
      <div className="mx-auto max-w-[1240px] grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-champagne">Virtual try-on</p>
          <h2 className="font-display mt-4 text-[clamp(42px,5.5vw,72px)] font-light leading-[0.98]">
            See it on <em className="text-dlv-champagne">you</em>,<br />before you buy.
          </h2>
          <p className="font-body mt-5 max-w-md text-[17px] leading-relaxed text-white/70">
            Open your camera and the piece appears on your hand, ears or neckline, live. Turn slowly for a full 360° view and save the one you like.
          </p>
          <Link href="/try-on?m=ring&start=1"
            className="mt-8 inline-flex h-14 items-center gap-3 rounded-full bg-dlv-ivory px-8 font-body text-[13px] tracking-[0.18em] uppercase text-dlv-ink transition hover:bg-dlv-gold hover:text-white">
            <Camera className="h-5 w-5" /> Open the mirror
          </Link>
          <p className="mt-4 flex items-center gap-1.5 font-body text-xs text-white/65">
            <ShieldCheck className="h-3.5 w-3.5" /> Runs on your phone. Nothing is uploaded or saved.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {TILES.map((t) => (
            <Link key={t.m} href={`/try-on?m=${t.m}&start=1`}
              className="group relative overflow-hidden rounded-2xl bg-white/[0.06] ring-1 ring-white/10 p-4 sm:p-6 transition hover:bg-white/[0.1] hover:ring-dlv-gold/50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={renderSrc(sampleById(t.product))} alt="" loading="lazy"
                className="mx-auto aspect-square w-[78%] object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] transition duration-500 group-hover:scale-105" />
              <div className="mt-3 flex items-end justify-between gap-2">
                <div>
                  <p className="font-display text-[24px] sm:text-[28px] leading-none">{t.label}</p>
                  <p className="font-body mt-1 text-xs text-white/55">{t.line}</p>
                </div>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-dlv-ivory text-dlv-ink transition group-hover:bg-dlv-gold group-hover:text-white">
                  <Camera className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
