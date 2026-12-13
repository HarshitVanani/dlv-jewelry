import Link from 'next/link';

const PROMISES = [
  { t: 'Lab-grown, not mined', d: 'Every diamond is grown by chemical vapour deposition (CVD) in our own facility.' },
  { t: 'IGI report from one carat', d: 'Centre stones of one carat and above come with their own IGI grading report.' },
  { t: 'BIS hallmarked gold', d: '14KT and 18KT gold, hallmarked with a unique HUID on every piece.' },
  { t: 'Priced on today’s gold rate', d: 'Gold weight, making charges and stones are listed separately. Nothing hidden.' },
];

export default function Promise() {
  return (
    <section className="bg-dlv-silk py-20 sm:py-28 px-6 sm:px-10">
      <div className="mx-auto max-w-[1240px]">
        <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">With every piece</p>
        <h2 className="font-display mt-4 text-[clamp(40px,5vw,64px)] font-light leading-[1.0]">The DLV <em className="text-dlv-gold">promise</em></h2>
        <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p) => (
            <div key={p.t} className="border-t border-dlv-gold/40 pt-5">
              <h3 className="font-display text-[26px] leading-tight">{p.t}</h3>
              <p className="font-body mt-3 text-dlv-muted leading-relaxed">{p.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-2xl bg-dlv-ivory p-8 sm:p-10">
          <div>
            <h3 className="font-display text-[34px] font-light leading-tight">Have a design of your own?</h3>
            <p className="font-body mt-2 text-dlv-muted max-w-xl">Send us a sketch, a photo or a few words. We reply within one business day.</p>
          </div>
          <Link href="/custom-builder" className="inline-flex h-12 items-center justify-center bg-dlv-ink px-8 font-body text-[13px] tracking-[0.18em] uppercase text-dlv-ivory transition hover:bg-dlv-gold shrink-0">
            Start a custom piece
          </Link>
        </div>
      </div>
    </section>
  );
}
