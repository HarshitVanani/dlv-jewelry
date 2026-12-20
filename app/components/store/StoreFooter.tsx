import Link from 'next/link';
import { whatsappLink } from '@/lib/site';

export default function StoreFooter() {
  return (
    <footer className="bg-dlv-ink text-dlv-ivory/80 px-6 sm:px-10 pt-16 pb-10">
      <div className="mx-auto max-w-[1240px] grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-4xl font-semibold tracking-[0.08em] text-dlv-ivory">DLV</p>
          <p className="font-body text-[10px] tracking-[0.4em] text-dlv-champagne mt-1">JEWELLERY</p>
          <p className="font-body text-sm mt-4 leading-relaxed text-dlv-ivory/60">Lab-grown diamond jewellery in hallmarked gold. A concept storefront: online shop, 3D viewer, camera try-on and an admin panel with Excel import.</p>
        </div>
        <div className="font-body text-sm space-y-2.5">
          <p className="text-[11px] tracking-[0.3em] uppercase text-dlv-champagne mb-4">Jewellery</p>
          <Link href="/#showcase" className="block hover:text-dlv-champagne">Rings</Link>
          <Link href="/#showcase" className="block hover:text-dlv-champagne">Earrings</Link>
          <Link href="/#showcase" className="block hover:text-dlv-champagne">Pendants</Link>
          <Link href="/#showcase" className="block hover:text-dlv-champagne">Bracelets</Link>
        </div>
        <div className="font-body text-sm space-y-2.5">
          <p className="text-[11px] tracking-[0.3em] uppercase text-dlv-champagne mb-4">Explore</p>
          <Link href="/try-on" className="block hover:text-dlv-champagne">Virtual try-on</Link>
          <Link href="/custom-builder" className="block hover:text-dlv-champagne">Design your ring</Link>
          <Link href="/privacy" className="block hover:text-dlv-champagne">Privacy</Link>
          <a href="https://github.com/HarshitVanani/dlv-jewelry" className="block hover:text-dlv-champagne" rel="noopener">Source code</a>
        </div>
        <div className="font-body text-sm">
          <p className="text-[11px] tracking-[0.3em] uppercase text-dlv-champagne mb-4">Visit or write</p>
          <p className="text-dlv-ivory/60 leading-relaxed">Surat, Gujarat, India<br />Mon–Sat, 10 am – 7 pm</p>
          <a href={whatsappLink('Hello DLV, I have a question about your jewellery.')} className="inline-block mt-4 border-b border-dlv-champagne pb-0.5 hover:text-dlv-champagne" rel="noopener">Message us on WhatsApp</a>
        </div>
      </div>
      <div className="mx-auto max-w-[1240px] mt-14 pt-6 border-t border-white/10 flex flex-wrap justify-between gap-3 font-body text-xs text-dlv-ivory/65">
        <span>Unofficial concept storefront with sample products, photos and prices. Not affiliated with Dev Labtech Venture Ltd.</span>
        <span>Designed &amp; built by Harshit Vanani</span>
      </div>
    </footer>
  );
}
