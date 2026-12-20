'use client';

import { useRates } from '@/lib/rates';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, X, Minus, Plus } from 'lucide-react';
import { useBag } from './BagContext';
import { formatINR, METAL_LABEL, priceOf, renderSrc } from '@/lib/catalog';
import { useCatalog } from '@/lib/catalog-context';
import { useWhatsApp } from '@/lib/site-context';
import AnnouncementBar, { useAnnouncement } from './AnnouncementBar';
import EnquiryForm from './EnquiryForm';

const LINKS = [
  { href: '/#showcase', label: 'Rings', drawer: 'rings' },
  { href: '/#showcase', label: 'Earrings', drawer: 'earrings' },
  { href: '/#showcase', label: 'Pendants', drawer: 'pendants' },
  { href: '/#showcase', label: 'Bracelets', drawer: 'bracelets' },
  { href: '/try-on', label: 'Try on' },
  { href: '/custom-builder', label: 'Custom design' },
];

/** Opens a showcase drawer from anywhere on the page. */
export const openDrawer = (id: string) => window.dispatchEvent(new CustomEvent('dlv:open-drawer', { detail: id }));


export default function SiteHeader() {
  useRates(); // re-render when live gold rates arrive
  const { byId } = useCatalog();
  const { count, pulse, open, setOpen, lines, setQty, total } = useBag();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [asking, setAsking] = useState(false);
  const whatsappLink = useWhatsApp();
  const bar = useAnnouncement();
  const barOn = bar.show && !scrolled;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const bagLines = [...lines.map((l) => {
    const p = byId(l.id);
    if (!p) return '';
    return `• ${p.name} (${p.id}), ${p.karat}KT ${METAL_LABEL[l.metal]}${l.size ? `, ring size ${l.size}` : ''} × ${l.qty} — ${formatINR(priceOf(p) * l.qty)}`;
  }), `Total: ${formatINR(total)}`].filter(Boolean).join('\n');
  const orderText = `Hello DLV, I would like to order:\n${bagLines}`;
  const order = () => window.open(whatsappLink(orderText), '_blank', 'noopener');

  return (
    <>
      {bar.show && <AnnouncementBar bars={bar.bars} hidden={scrolled} onClose={bar.close} />}
      <header style={{ top: barOn ? 'var(--bar-h)' : 0 }} className={`fixed inset-x-0 z-[100] h-20 transition-[background-color,top] duration-500 ${scrolled ? 'bg-dlv-ivory/90 backdrop-blur-md shadow-[0_1px_0_rgba(168,130,63,0.18)]' : 'bg-transparent'}`}>
        <div className="mx-auto max-w-[1440px] h-full px-5 sm:px-8 flex items-center gap-6">
          <button type="button" className="lg:hidden -ml-2 h-11 w-11 grid place-items-center text-dlv-ink" aria-label="Open menu" onClick={() => setMenu(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <span className="relative h-10 w-10 rounded-full overflow-hidden ring-1 ring-dlv-gold/40 bg-white">
              <Image src="/logo.avif" alt="" fill sizes="40px" className="object-cover" priority />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[26px] font-semibold tracking-[0.08em] text-dlv-ink">DLV</span>
              <span className="block font-body text-[9px] tracking-[0.4em] text-dlv-gold mt-0.5">JEWELLERY</span>
            </span>
          </Link>
          <nav className="hidden lg:flex items-center gap-8 mx-auto font-body text-[12px] tracking-[0.24em] uppercase text-dlv-ink/70">
            {LINKS.map((l) => (
              <Link key={l.label} href={l.href} onClick={() => l.drawer && openDrawer(l.drawer)} className="hover:text-dlv-gold transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="ml-auto lg:ml-0 relative flex items-center gap-2 h-11 px-4 rounded-full border border-dlv-ink/15 text-dlv-ink bg-white/40 backdrop-blur hover:border-dlv-gold transition"
            aria-label={`Bag, ${count} items`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="font-body text-sm hidden sm:inline">Bag</span>
            <motion.span
              key={pulse}
              initial={{ scale: pulse ? 1.6 : 1 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 14 }}
              className="min-w-6 h-6 px-1.5 rounded-full bg-dlv-ink text-dlv-ivory text-xs font-semibold grid place-items-center"
            >
              {count}
            </motion.span>
          </button>
        </div>
      </header>

      {/* mobile menu */}
      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-[120] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/60" onClick={() => setMenu(false)} />
            <motion.nav
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}
              className="silk absolute inset-y-0 left-0 w-[84%] max-w-sm p-6 text-dlv-ink flex flex-col"
            >
              <button type="button" aria-label="Close menu" className="self-end h-11 w-11 grid place-items-center" onClick={() => setMenu(false)}><X className="h-5 w-5" /></button>
              <div className="mt-6 flex flex-col">
                {LINKS.map((l) => (
                  <Link key={l.label} href={l.href} onClick={() => { setMenu(false); if (l.drawer) openDrawer(l.drawer); }} className="font-display text-[34px] font-light py-3 border-b border-dlv-ink/10">
                    {l.label}
                  </Link>
                ))}
              </div>
              <p className="mt-auto font-body text-[11px] tracking-[0.3em] text-dlv-gold">LAB-GROWN DIAMONDS · MADE IN SURAT</p>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* bag */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[130]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 300 }}
              className="absolute inset-y-0 right-0 w-full sm:w-[420px] bg-dlv-ivory text-dlv-ink flex flex-col"
              aria-label="Your bag"
            >
              <div className="flex items-center justify-between px-6 h-20 border-b border-black/10">
                <h2 className="font-display text-4xl font-light">Your bag</h2>
                <button type="button" aria-label="Close bag" className="h-11 w-11 grid place-items-center" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
              </div>
              <div className="flex-1 overflow-y-auto px-6">
                {lines.length === 0 && <p className="font-body text-black/55 py-12 text-center">Your bag is empty. Open a drawer in the showcase to find something you love.</p>}
                {lines.map((l) => {
                  const p = byId(l.id);
                  if (!p) return null;
                  return (
                    <div key={l.key} className="flex gap-4 py-5 border-b border-black/10">
                      <div className="velvet h-20 w-20 shrink-0 rounded-md overflow-hidden relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={renderSrc(p)} alt="" className="absolute inset-0 h-full w-full object-contain p-1" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-lg leading-tight">{p.name}</p>
                        <p className="font-body text-xs text-black/55 mt-1">{p.karat}KT {METAL_LABEL[l.metal]}{l.size ? ` · size ${l.size}` : ''}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center border border-black/15 rounded-full">
                            <button type="button" aria-label="Remove one" className="h-9 w-9 grid place-items-center" onClick={() => setQty(l.key, l.qty - 1)}><Minus className="h-3.5 w-3.5" /></button>
                            <span className="w-6 text-center text-sm">{l.qty}</span>
                            <button type="button" aria-label="Add one" className="h-9 w-9 grid place-items-center" onClick={() => setQty(l.key, l.qty + 1)}><Plus className="h-3.5 w-3.5" /></button>
                          </div>
                          <span className="font-body font-medium">{formatINR(priceOf(p) * l.qty)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-black/10 p-6 space-y-4 max-h-[78svh] overflow-y-auto">
                <div className="flex items-baseline justify-between">
                  <span className="font-body text-black/60">Total, incl. GST</span>
                  <span className="font-display text-4xl font-light">{formatINR(total)}</span>
                </div>
                <button type="button" disabled={!lines.length} onClick={order} className="w-full h-12 bg-dlv-ink text-dlv-ivory font-body text-[13px] tracking-[0.18em] uppercase disabled:opacity-40">
                  Order on WhatsApp
                </button>
                {!!lines.length && !asking && (
                  <button type="button" onClick={() => setAsking(true)} className="w-full h-11 border border-dlv-ink/20 font-body text-[12px] tracking-[0.16em] uppercase hover:border-dlv-ink transition">
                    Or send as an enquiry
                  </button>
                )}
                {!!lines.length && asking && (
                  <EnquiryForm source="bag" details={bagLines} whatsappText={orderText} messageLabel="Anything we should know?" submitLabel="Send my bag" />
                )}
                <p className="font-body text-xs text-black/50 text-center">Prices follow today’s gold rate. We confirm your order and delivery date before anything is charged.</p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
