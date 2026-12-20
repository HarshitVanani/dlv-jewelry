'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { sampleById } from '@/lib/catalog';
import type { SilkStage } from '@/lib/three/SilkStage';

/**
 * Landing hero.
 * If a film exists at /public/hero/dlv-hero.mp4 (and optionally dlv-hero-mobile.mp4
 * for phones) it plays as the background. Until then a live 3D scene recreates the
 * opening shot: a solitaire floating in on a golden light trail over cream silk.
 */
// set NEXT_PUBLIC_HERO_VIDEO=1 once the film files are in /public/hero (see docs/HERO-VIDEO.md)
const HAS_VIDEO = process.env.NEXT_PUBLIC_HERO_VIDEO === '1';
const VIDEO = '/hero/dlv-hero.mp4';
const VIDEO_MOBILE = '/hero/dlv-hero-mobile.mp4';
const POSTER = '/hero/dlv-hero-poster.jpg';

async function exists(url: string) {
  try { const r = await fetch(url, { method: 'HEAD' }); return r.ok && (r.headers.get('content-type') ?? '').startsWith('video'); } catch { return false; }
}

function SilkCanvas() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stage: SilkStage | null = null;
    let alive = true;
    // start the 3D scene once the page has painted, so text and buttons appear first
    const start = () => import('@/lib/three/SilkStage').then(({ SilkStage }) => {
      if (!alive || !host.current) return;
      try { stage = new SilkStage(host.current, sampleById('rg-solitaire-round'), 'yellow'); } catch (e) { console.error(e); }
    });
    const idle = typeof window.requestIdleCallback === 'function'; // not in older Safari
    const id = idle ? window.requestIdleCallback(() => void start(), { timeout: 1200 }) : window.setTimeout(() => void start(), 300);
    return () => {
      alive = false;
      if (idle) window.cancelIdleCallback(id); else clearTimeout(id);
      stage?.dispose();
    };
  }, []);
  return <div ref={host} className="absolute inset-0 silk" aria-hidden="true" />;
}

export default function HeroSection() {
  const [video, setVideo] = useState<string | null | undefined>(undefined); // undefined = checking

  useEffect(() => {
    if (!HAS_VIDEO) { setVideo(null); return; } // eslint-disable-line react-hooks/set-state-in-effect -- no film: show the 3D scene
    (async () => {
      const phone = matchMedia('(max-width: 820px)').matches;
      if (phone && (await exists(VIDEO_MOBILE))) return setVideo(VIDEO_MOBILE);
      setVideo((await exists(VIDEO)) ? VIDEO : null);
    })();
  }, []);

  const lines = ['Brilliance,', 'grown with care.'];

  return (
    <section className="relative h-[100svh] min-h-[620px] overflow-hidden bg-dlv-silk text-dlv-ink">
      {video ? (
        <video className="absolute inset-0 h-full w-full object-cover" src={video} poster={POSTER} autoPlay muted loop playsInline />
      ) : video === null ? (
        <SilkCanvas />
      ) : (
        <div className="absolute inset-0 silk" />
      )}

      {/* legibility veil: left on desktop, bottom on phones */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(244,236,224,0.92)_0%,rgba(244,236,224,0.55)_32%,rgba(244,236,224,0)_58%)] max-lg:bg-[linear-gradient(0deg,rgba(244,236,224,0.97)_0%,rgba(244,236,224,0.8)_34%,rgba(244,236,224,0)_62%)]" />

      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] items-end lg:items-center px-6 sm:px-10 lg:px-16 pb-14 lg:pb-0 pt-[calc(5rem+var(--bar-h,0px))]">
        <div className="max-w-xl">
          <motion.p
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }}
            className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold"
          >
            Lab-grown diamonds · Made in Surat
          </motion.p>
          <h1 className="font-display mt-5 text-[clamp(46px,7vw,96px)] font-light leading-[0.98] tracking-[-0.01em]">
            {lines.map((l, i) => (
              <span key={l} className="block overflow-hidden pb-1">
                <motion.span
                  className={`block ${i === 1 ? 'italic text-dlv-gold' : ''}`}
                  initial={{ y: '105%' }} animate={{ y: 0 }}
                  transition={{ delay: 0.7 + i * 0.18, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 1 }}
            className="font-body mt-6 max-w-md text-[17px] leading-relaxed text-dlv-muted"
          >
            Lab-grown diamond jewellery in hallmarked gold, priced on today’s gold rate with nothing hidden.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7, duration: 0.8 }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <a href="#showcase" className="inline-flex h-12 items-center bg-dlv-ink px-8 font-body text-[13px] tracking-[0.18em] uppercase text-dlv-ivory transition hover:bg-dlv-gold">
              Shop now
            </a>
            <a href="#ring-box" className="inline-flex h-12 items-center border border-dlv-ink/25 bg-white/30 px-8 font-body text-[13px] tracking-[0.18em] uppercase backdrop-blur-sm transition hover:border-dlv-gold">
              Open the ring box
            </a>
          </motion.div>
        </div>
      </div>

      <motion.a
        href="#ring-box"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden lg:flex flex-col items-center gap-2 font-body text-[10px] tracking-[0.35em] uppercase text-dlv-muted"
        aria-label="Scroll down"
      >
        Scroll
        <span className="block h-10 w-px bg-gradient-to-b from-dlv-gold to-transparent animate-pulse" />
      </motion.a>
    </section>
  );
}
