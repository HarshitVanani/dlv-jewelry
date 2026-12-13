'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import { BadgeCheck, ExternalLink, RotateCw, ScanLine } from 'lucide-react';
import RateTicker from './RateTicker';
import { JOURNEY, LINKS, PROMISES, SAMPLE_REPORT, STATS, STATS_ARE_SAMPLE } from '@/lib/trust';

/* ------------------------------------------------------------------ seals */
const ROSETTE = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = i % 2 ? 42 : 46;
    pts.push(`${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`);
  }
  return pts.join(' ');
})();

function Seal({ icon }: { icon: (typeof PROMISES)[number]['icon'] }) {
  return (
    <svg viewBox="0 0 100 100" className="h-16 w-16 drop-shadow-[0_6px_10px_rgba(120,85,30,0.25)]" aria-hidden="true">
      <defs>
        <linearGradient id={`g-${icon}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dc9c" /><stop offset="0.5" stopColor="#c9a052" /><stop offset="1" stopColor="#8a6a2c" />
        </linearGradient>
      </defs>
      <polygon points={ROSETTE} fill={`url(#g-${icon})`} />
      <circle cx="50" cy="50" r="34" fill="none" stroke="#fff6dc" strokeOpacity="0.7" strokeWidth="1.2" />
      <circle cx="50" cy="50" r="30" fill="#b48a3f" fillOpacity="0.35" />
      <g fill="none" stroke="#fffaf0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {icon === 'leaf' && <><path d="M36 62 C36 44 48 36 64 36 C64 52 56 64 38 64 Z" /><path d="M38 62 L54 46" /></>}
        {icon === 'report' && <><rect x="38" y="33" width="24" height="32" rx="2" /><path d="M43 42h14M43 49h14M43 56h8" /></>}
        {icon === 'hallmark' && <><path d="M50 33 L64 41 V53 C64 61 57 66 50 68 C43 66 36 61 36 53 V41 Z" /><path d="M44 51 l5 5 9-10" /></>}
        {icon === 'scale' && <><path d="M50 34 V66 M40 66 h20 M36 42 h28" /><path d="M36 42 l-6 12 h12 z M64 42 l-6 12 h12 z" /></>}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------- count up */
function Counter({ value, suffix, decimals = 0, run }: { value: number; suffix: string; decimals?: number; run: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(value); return; }
    let raf = 0;
    const t0 = performance.now(), dur = 1600;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      setN(value * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value]);
  const shown = decimals ? n.toFixed(decimals) : Math.round(n).toLocaleString('en-IN');
  return <>{shown}{suffix}</>;
}

/* ----------------------------------------------------- flip certificate */
function Certificate() {
  const [flipped, setFlipped] = useState(false);
  const r = SAMPLE_REPORT;
  const rows: [string, string][] = [['Shape', r.shape], ['Carat weight', `${r.carat} ct`], ['Colour', r.colour], ['Clarity', r.clarity], ['Cut', r.cut], ['Polish', r.polish], ['Symmetry', r.symmetry]];
  return (
    <div className="[perspective:1400px]">
      <button type="button" onClick={() => setFlipped((f) => !f)} aria-pressed={flipped}
        aria-label={flipped ? 'Show the front of the sample report' : 'Turn the sample report over'}
        className="relative block w-full aspect-[4/5] sm:aspect-[5/4] lg:aspect-[6/5] text-left transition-transform duration-700 [transform-style:preserve-3d]"
        style={{ transform: flipped ? 'rotateY(180deg)' : undefined }}>
        {/* front */}
        <div className="absolute inset-0 rounded-2xl bg-[#fffdf8] p-5 sm:p-7 shadow-[0_24px_60px_-20px_rgba(60,40,10,0.35)] ring-1 ring-black/5 [backface-visibility:hidden] overflow-hidden">
          <div className="absolute inset-3 rounded-xl border border-dlv-gold/40 pointer-events-none" />
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(201,160,82,0.18),transparent_70%)]" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="font-body text-[10px] tracking-[0.35em] uppercase text-dlv-gold">Laboratory-grown diamond</p>
              <p className="font-display text-[26px] sm:text-[30px] leading-tight mt-1">Grading Report</p>
              <p className="font-body text-xs text-dlv-muted mt-1">Sample · No. {r.number}</p>
            </div>
            <div className="grid h-14 w-14 shrink-0 grid-cols-5 gap-[2px] rounded-md bg-white p-1.5 ring-1 ring-black/10" aria-hidden="true">
              {Array.from({ length: 25 }, (_, i) => <span key={i} className={((i * 7) % 3 === 0 || i % 6 === 0) ? 'bg-dlv-ink' : 'bg-transparent'} />)}
            </div>
          </div>
          <dl className="relative mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 font-body text-[13px]">
            {rows.map(([k, v]) => (
              <div key={k} className="border-b border-dlv-ink/10 pb-1.5">
                <dt className="text-[10px] tracking-[0.2em] uppercase text-dlv-muted">{k}</dt>
                <dd className="mt-0.5">{v}</dd>
              </div>
            ))}
            <div className="border-b border-dlv-ink/10 pb-1.5">
              <dt className="text-[10px] tracking-[0.2em] uppercase text-dlv-muted">Growth</dt>
              <dd className="mt-0.5">{r.growth}</dd>
            </div>
          </dl>
          <p className="absolute inset-x-5 sm:inset-x-7 bottom-5 flex items-center justify-between font-body text-[11px] text-dlv-muted">
            <span>Inscription on girdle: “LG {r.number.slice(3)}”</span>
            <span className="inline-flex items-center gap-1 text-dlv-ink"><RotateCw className="h-3.5 w-3.5" /> Tap to turn</span>
          </p>
        </div>
        {/* back */}
        <div className="absolute inset-0 rounded-2xl bg-dlv-ink text-dlv-ivory p-6 sm:p-8 shadow-[0_24px_60px_-20px_rgba(60,40,10,0.45)] [backface-visibility:hidden] [transform:rotateY(180deg)] flex flex-col">
          <ScanLine className="h-8 w-8 text-dlv-gold" />
          <p className="font-display text-[28px] leading-tight mt-4">Check it yourself, in a minute.</p>
          <ol className="mt-4 space-y-2.5 font-body text-sm text-white/75 list-decimal pl-5">
            <li>Find the report number on your certificate (also laser-inscribed on the diamond&apos;s edge).</li>
            <li>Open IGI&apos;s website and choose <span className="text-white">Verify Report</span>.</li>
            <li>Enter the number and the carat weight. The report should match exactly.</li>
          </ol>
          <span className="mt-auto inline-flex items-center gap-1 font-body text-[11px] text-white/50"><RotateCw className="h-3.5 w-3.5" /> Tap to turn back</span>
        </div>
      </button>
      <a href={LINKS.igi} target="_blank" rel="noreferrer"
        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 bg-dlv-ink px-6 font-body text-[13px] tracking-[0.16em] uppercase text-dlv-ivory hover:bg-dlv-gold transition">
        Verify a report on igi.org <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  );
}

/* ------------------------------------------------------------ HUID check */
function HuidCheck() {
  const [v, setV] = useState('');
  const clean = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const valid = /^[A-Z0-9]{6}$/.test(clean);
  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-6 sm:p-8 ring-1 ring-black/5 shadow-[0_24px_60px_-28px_rgba(60,40,10,0.3)]">
      <p className="font-body text-[10px] tracking-[0.35em] uppercase text-dlv-gold">Hallmark check</p>
      <h3 className="font-display text-[28px] sm:text-[32px] leading-tight mt-2">Every piece has its own ID.</h3>
      <p className="font-body text-sm text-dlv-muted mt-2 leading-relaxed">
        Indian law requires hallmarked gold to carry three marks. The last one, the HUID, is unique to your piece and can be checked on the government&apos;s BIS Care app.
      </p>

      {/* the three marks, as stamped inside the band */}
      <div className="mt-6 rounded-xl bg-gradient-to-b from-[#f6e7c4] to-[#d9b66f] p-4 shadow-inner">
        <div className="flex items-center justify-center gap-2 sm:gap-3 font-mono text-[13px] sm:text-[15px] tracking-[0.12em] text-[#5b4419]">
          <span className="rounded border border-[#8a6a2c]/50 px-2 py-1">BIS</span>
          <span className="rounded border border-[#8a6a2c]/50 px-2 py-1">18K750</span>
          <span className={`rounded border px-2 py-1 transition ${valid ? 'border-[#3d6b35] bg-white/40' : 'border-[#8a6a2c]/50'}`}>{(clean || 'AB12CD').padEnd(6, '·')}</span>
        </div>
        <div className="mt-2 grid grid-cols-3 text-center font-body text-[10px] tracking-[0.12em] uppercase text-[#6f5527]">
          <span>Standard mark</span><span>Purity</span><span>HUID</span>
        </div>
      </div>

      <label className="mt-6 block font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted" htmlFor="huid">Type a HUID to see how it works</label>
      <input id="huid" value={clean} onChange={(e) => setV(e.target.value)} inputMode="text" autoCapitalize="characters" autoComplete="off" spellCheck={false}
        placeholder="6 letters / numbers" maxLength={6}
        className="mt-2 h-12 w-full rounded-md border border-black/15 bg-white px-4 font-mono text-lg tracking-[0.3em] uppercase" />
      <p className={`mt-2 flex items-center gap-1.5 font-body text-xs ${valid ? 'text-[#3d6b35]' : 'text-dlv-muted'}`} aria-live="polite">
        {valid ? <><BadgeCheck className="h-4 w-4" /> Correct format. Open BIS Care → “Verify HUID” and enter {clean} to see the purity and jeweller.</> : `${clean.length}/6 characters`}
      </p>
      <div className="mt-auto pt-6 grid grid-cols-2 gap-2">
        <a href={LINKS.bisCareAndroid} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center rounded-full border border-dlv-ink/20 font-body text-[12px] tracking-[0.1em] uppercase hover:border-dlv-ink">BIS Care · Android</a>
        <a href={LINKS.bisCareIOS} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center rounded-full border border-dlv-ink/20 font-body text-[12px] tracking-[0.1em] uppercase hover:border-dlv-ink">BIS Care · iPhone</a>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- journey */
function Journey() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] });
  const prog = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const scaleX = useTransform(prog, [0, 1], [0, 1]);
  return (
    <div className="mt-20 sm:mt-24">
      <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">The journey of your diamond</p>
      <h3 className="font-display mt-3 text-[clamp(32px,4vw,48px)] font-light leading-tight">From seed to your hand, every step on record.</h3>
      <ol ref={ref} className="relative mt-10 grid gap-8 lg:grid-cols-5 lg:gap-6">
        {/* line that draws as you scroll */}
        <div className="absolute left-[19px] top-2 bottom-2 w-px bg-dlv-gold/20 lg:left-0 lg:right-0 lg:top-[19px] lg:bottom-auto lg:h-px lg:w-auto" aria-hidden="true">
          <motion.div className="h-full w-full origin-top bg-dlv-gold lg:hidden" style={{ scaleY: scaleX }} />
          <motion.div className="hidden h-full w-full origin-left bg-dlv-gold lg:block" style={{ scaleX }} />
        </div>
        {JOURNEY.map((s, i) => (
          <motion.li key={s.t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.5, delay: i * 0.08 }}
            className="relative pl-14 lg:pl-0 lg:pt-14">
            <span className="absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full bg-dlv-ink font-display text-lg text-dlv-ivory ring-4 ring-dlv-silk">{i + 1}</span>
            <p className="font-display text-[24px] leading-tight">{s.t}</p>
            <p className="font-body mt-2 text-sm leading-relaxed text-dlv-muted">{s.d}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/* --------------------------------------------------------------- section */
export default function TrustSection() {
  const statsRef = useRef<HTMLDivElement>(null);
  const statsIn = useInView(statsRef, { once: true, margin: '-10% 0px' });
  return (
    <section id="promise" className="relative bg-dlv-silk py-20 sm:py-28 px-5 sm:px-10 overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-dlv-gold/50 to-transparent" />
      <div className="mx-auto max-w-[1240px]">
        <div className="max-w-2xl">
          <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">With every piece</p>
          <h2 className="font-display mt-4 text-[clamp(40px,5vw,64px)] font-light leading-[1.0]">The DLV <em className="text-dlv-gold">promise</em></h2>
          <p className="font-body mt-4 text-dlv-muted text-[17px] leading-relaxed">Promises are easy to write. So every one of ours comes with a way to check it yourself.</p>
        </div>

        {/* promise cards */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p, i) => (
            <motion.div key={p.t} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group relative rounded-2xl bg-dlv-ivory p-7 ring-1 ring-dlv-gold/20 shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_18px_40px_-28px_rgba(80,55,20,0.35)] transition duration-300 hover:-translate-y-1 hover:ring-dlv-gold/50 hover:shadow-[0_28px_50px_-26px_rgba(80,55,20,0.45)]">
              <motion.div initial={{ scale: 1.7, rotate: -25, opacity: 0 }} whileInView={{ scale: 1, rotate: 0, opacity: 1 }} viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 + i * 0.1 }}>
                <Seal icon={p.icon} />
              </motion.div>
              <h3 className="font-display mt-5 text-[25px] leading-tight">{p.t}</h3>
              <p className="font-body mt-2.5 text-[15px] leading-relaxed text-dlv-muted">{p.d}</p>
            </motion.div>
          ))}
        </div>

        {/* today's gold & silver rates, sliding */}
        <RateTicker />

        {/* proof: certificate + hallmark */}
        <div className="mt-16 sm:mt-20">
          <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">Don&apos;t take our word for it</p>
          <h3 className="font-display mt-3 text-[clamp(32px,4vw,48px)] font-light leading-tight">Two checks anyone can do.</h3>
          <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:items-stretch">
            <Certificate />
            <HuidCheck />
          </div>
        </div>

        <Journey />

        {/* numbers */}
        <div ref={statsRef} className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-dlv-gold/25 ring-1 ring-dlv-gold/25 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="bg-dlv-ivory px-5 py-8 text-center">
              <p className="font-display text-[clamp(36px,4.5vw,56px)] font-light leading-none tabular-nums"><Counter value={s.value} suffix={s.suffix} decimals={s.decimals} run={statsIn} /></p>
              <p className="font-body mt-2 text-xs tracking-[0.18em] uppercase text-dlv-muted">{s.label}</p>
            </div>
          ))}
        </div>
        {STATS_ARE_SAMPLE && <p className="mt-3 text-center font-body text-[11px] text-dlv-muted">Sample figures for this preview.</p>}

        {/* custom design prompt (kept from the previous section) */}
        <div className="mt-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-2xl bg-dlv-ivory p-8 sm:p-10 ring-1 ring-dlv-gold/20">
          <div>
            <h3 className="font-display text-[34px] font-light leading-tight">Have a design of your own?</h3>
            <p className="font-body mt-2 text-dlv-muted max-w-xl">Build it in 3D, try it on, then send it to us. We reply within one business day.</p>
          </div>
          <Link href="/custom-builder" className="inline-flex h-12 items-center justify-center bg-dlv-ink px-8 font-body text-[13px] tracking-[0.18em] uppercase text-dlv-ivory transition hover:bg-dlv-gold shrink-0">
            Start a custom piece
          </Link>
        </div>
      </div>
    </section>
  );
}
