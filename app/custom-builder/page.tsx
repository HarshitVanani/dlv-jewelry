'use client';

import { useRates } from '@/lib/rates';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Search, ShieldCheck, RotateCw, Camera } from 'lucide-react';
import Link from 'next/link';
import CaratScale from '@/components/store/CaratScale';
import PriceBreakdown from '@/components/store/PriceBreakdown';
import DropHint from '@/components/store/DropHint';
import { formatINR, METAL_LABEL, type Metal, type Shape } from '@/lib/catalog';
import { BANDS, CARAT_MAX, CARAT_MIN, CLARITIES, DEFAULT_SPEC, ENGRAVING_MAX, SHAPES, customPrice, decodeSpec, encodeSpec, specToProduct, type CustomSpec } from '@/lib/custom';
import { useWhatsApp } from '@/lib/site-context';
import EnquiryForm from '@/components/store/EnquiryForm';
import type { ConfiguratorStage } from '@/lib/three/ConfiguratorStage';

const STEPS = ['Shape', 'Carat & clarity', 'Band & metal', 'Review'];
const SWATCH: Record<Metal, string> = { yellow: '#e2b65e', rose: '#e6a088', white: '#d9dbe0' };
const RING_SIZES = Array.from({ length: 17 }, (_, i) => String(i + 6));

/** Small outline of each cut, drawn from above. */
function ShapeIcon({ shape }: { shape: Shape }) {
  const c = 'fill-none stroke-current';
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
      {shape === 'round' && <><circle cx="20" cy="20" r="14" className={c} strokeWidth="1.4" /><polygon points="20,10 27,20 20,30 13,20" className={c} strokeWidth="0.8" /></>}
      {shape === 'princess' && <><rect x="8" y="8" width="24" height="24" className={c} strokeWidth="1.4" /><path d="M8 8 L32 32 M32 8 L8 32" className={c} strokeWidth="0.8" /></>}
      {shape === 'oval' && <><ellipse cx="20" cy="20" rx="10" ry="15" className={c} strokeWidth="1.4" /><polygon points="20,9 25,20 20,31 15,20" className={c} strokeWidth="0.8" /></>}
      {shape === 'radiant' && <><polygon points="13,6 27,6 31,10 31,30 27,34 13,34 9,30 9,10" className={c} strokeWidth="1.4" /><path d="M13 6 L27 34 M27 6 L13 34" className={c} strokeWidth="0.8" /></>}
      {shape === 'emerald' && <><polygon points="13,6 27,6 31,10 31,30 27,34 13,34 9,30 9,10" className={c} strokeWidth="1.4" /><rect x="14" y="11" width="12" height="18" className={c} strokeWidth="0.8" /></>}
      {shape === 'pear' && <><path d="M20 5 C26 14 31 20 31 26 A11 11 0 0 1 9 26 C9 20 14 14 20 5Z" className={c} strokeWidth="1.4" /><path d="M20 9 L24 25 L20 33 L16 25Z" className={c} strokeWidth="0.8" /></>}
    </svg>
  );
}

function RingPreview({ spec, onZoom }: { spec: CustomSpec; onZoom: (z: boolean) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<ConfiguratorStage | null>(null);
  const [ready, setReady] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const shapeKey = `${spec.shape}|${spec.band}|${spec.carat.toFixed(2)}`;

  useEffect(() => {
    let alive = true;
    import('@/lib/three/ConfiguratorStage').then(({ ConfiguratorStage }) => {
      if (!alive || !host.current) return;
      try {
        stage.current = new ConfiguratorStage(host.current);
        stage.current.setProduct(specToProduct(spec), spec.metal);
        if (process.env.NODE_ENV !== 'production') (window as unknown as { __stage: unknown }).__stage = stage.current;
        setReady(true);
      } catch (e) { console.error(e); }
    });
    return () => { alive = false; stage.current?.dispose(); stage.current = null; };
    // created once; changes are pushed below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // geometry changes rebuild the ring (debounced so dragging the carat slider stays smooth)
  useEffect(() => {
    if (!stage.current) return;
    const t = setTimeout(() => stage.current?.setProduct(specToProduct(spec), spec.metal), 90);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shapeKey]);

  // metal is changed live on the existing ring
  useEffect(() => { stage.current?.setMetal(spec.metal); }, [spec.metal]);
  // engraving: debounced so the ring turns once the customer pauses typing
  useEffect(() => {
    const t = setTimeout(() => stage.current?.setEngraving(spec.engraving ?? ''), 350);
    return () => clearTimeout(t);
  }, [spec.engraving, ready]);

  return (
    <div className="relative h-full w-full overflow-hidden sm:rounded-2xl bg-[#ede3d5]">
      <div ref={host} className="absolute inset-0" />
      {!ready && <div className="absolute inset-0 grid place-items-center"><div className="h-10 w-10 rounded-full border border-dlv-gold/30 border-t-dlv-gold animate-spin" /></div>}
      <div className="absolute left-4 top-4 font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted flex items-center gap-2 pointer-events-none">
        <RotateCw className="h-3.5 w-3.5" /> Drag to turn
      </div>
      <button
        type="button"
        onClick={() => { const z = stage.current?.toggleZoom() ?? false; setZoomed(z); onZoom(z); }}
        className="absolute right-4 top-4 flex items-center gap-2 h-10 px-4 rounded-full bg-white/80 backdrop-blur border border-black/5 font-body text-[13px] hover:bg-white transition"
      >
        <Search className="h-4 w-4" /> {zoomed ? 'Full view' : 'Close-up'}
      </button>
    </div>
  );
}

export default function CustomBuilderPage() {
  const rates = useRates(); // re-render when live gold rates arrive
  const whatsappLink = useWhatsApp();
  const [asking, setAsking] = useState(false);
  const [step, setStep] = useState(0);
  const [spec, setSpec] = useState<CustomSpec>(DEFAULT_SPEC);
  const set = <K extends keyof CustomSpec>(k: K, v: CustomSpec[K]) => setSpec((s) => ({ ...s, [k]: v }));
  // a shared design link (?d=…) opens that exact ring on the review step
  useEffect(() => {
    const d = decodeSpec(new URLSearchParams(window.location.search).get('d'));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the link is only readable in the browser
    if (d) { setSpec(d); setStep(3); }
  }, []);
  const price = useMemo(() => customPrice(spec), [spec, rates.gold24]); // eslint-disable-line react-hooks/exhaustive-deps
  const code = useMemo(() => encodeSpec(spec), [spec]);
  const product = useMemo(() => specToProduct(spec), [spec]);
  const shapeName = SHAPES.find((s) => s.id === spec.shape)!.name;
  const band = BANDS.find((b) => b.id === spec.band)!;

  const designLines = () => [
      'Hello DLV, I designed this ring on your website and would like a quote:',
      `• Shape: ${shapeName}`,
      `• Centre stone: ${spec.carat.toFixed(2)} ct lab-grown, ${spec.clarity}`,
      `• Setting: ${band.name}`,
      `• Metal: ${spec.karat}KT ${METAL_LABEL[spec.metal]}`,
      `• Ring size: ${spec.size} (Indian)`,
      ...(spec.engraving ? [`• Engraving inside: "${spec.engraving}"`] : []),
      `• Estimated price on the site: ${formatINR(price)}`,
      `• Design link: ${window.location.origin}/custom-builder?d=${code}`,
  ];
  const requestText = () => designLines().join('\n');
  const request = () => window.open(whatsappLink(requestText()), '_blank', 'noopener');

  const chip = (active: boolean) =>
    `border transition text-left ${active ? 'border-dlv-gold bg-white shadow-[0_0_0_1px_rgba(168,130,63,0.6)]' : 'border-black/10 bg-white/50 hover:border-black/25'}`;

  return (
    <main className="bg-dlv-ivory text-dlv-ink min-h-screen pt-[calc(6rem+var(--bar-h,0px))] pb-16 lg:pb-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
        <header className="text-center py-6 lg:py-10">
          <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">The bespoke atelier</p>
          <h1 className="font-display mt-3 text-[clamp(38px,5vw,64px)] font-light leading-[1.02]">Design your <em className="text-dlv-gold">ring</em></h1>
          <p className="font-body mt-3 text-dlv-muted max-w-xl mx-auto">Every choice appears on the ring as you make it. When it feels right, send it to us and our Surat atelier will make it for you.</p>
        </header>

        <div className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-5 lg:gap-10 items-start">
          {/* live preview: pinned while you choose */}
          <div className="sticky top-20 z-20 lg:top-24 h-[42svh] sm:h-[50svh] lg:h-[calc(100svh-8rem)] -mx-4 sm:mx-0 px-0">
            <RingPreview spec={spec} onZoom={() => {}} />
            <div className="pointer-events-none absolute bottom-3 left-3 sm:left-4 rounded-xl bg-white/85 backdrop-blur px-3 py-2 sm:px-4 sm:py-3 shadow-sm">
              <p className="font-display text-lg sm:text-xl leading-tight">{shapeName} · {spec.carat.toFixed(2)} ct</p>
              <p className="hidden sm:block font-body text-xs text-dlv-muted mt-0.5">{band.name} · {spec.karat}KT {METAL_LABEL[spec.metal]} · {spec.clarity}</p>
            </div>
          </div>

          {/* steps */}
          <div className="relative z-10 rounded-2xl bg-white/60 border border-black/5 p-5 sm:p-8">
            <nav className="grid grid-cols-4 gap-1 mb-7" aria-label="Steps">
              {STEPS.map((s, i) => (
                <button key={s} type="button" onClick={() => setStep(i)} className="text-left group">
                  <span className={`block h-[3px] rounded-full transition ${i <= step ? 'bg-dlv-gold' : 'bg-black/10'}`} />
                  <span className={`block mt-2 font-body text-[10px] sm:text-[11px] tracking-[0.18em] uppercase ${i === step ? 'text-dlv-ink' : 'text-dlv-muted'}`}>
                    <span className="hidden sm:inline">0{i + 1} · </span>{s}
                  </span>
                </button>
              ))}
            </nav>

            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.3 }}>
                {step === 0 && (
                  <section>
                    <h2 className="font-display text-[34px] font-light">Choose the shape</h2>
                    <p className="font-body text-sm text-dlv-muted mt-1">The outline of your centre stone.</p>
                    <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {SHAPES.map((s) => (
                        <button key={s.id} type="button" onClick={() => set('shape', s.id)} aria-pressed={spec.shape === s.id}
                          className={`${chip(spec.shape === s.id)} rounded-xl p-4 flex flex-col items-start gap-2`}>
                          <span className={spec.shape === s.id ? 'text-dlv-gold' : 'text-dlv-ink/70'}><ShapeIcon shape={s.id} /></span>
                          <span className="font-display text-[20px] leading-none">{s.name}</span>
                          <span className="font-body text-xs text-dlv-muted">{s.note}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {step === 1 && (
                  <section>
                    <h2 className="font-display text-[34px] font-light">Carat &amp; clarity</h2>
                    <p className="font-body text-sm text-dlv-muted mt-1">Watch the stone grow as you slide.</p>
                    <div className="mt-6 rounded-xl bg-white/70 border border-black/5 p-5">
                      <div className="flex items-baseline justify-between">
                        <label htmlFor="carat" className="font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted">Centre stone</label>
                        <span className="font-display text-4xl font-light">{spec.carat.toFixed(2)} <span className="text-xl">ct</span></span>
                      </div>
                      <input id="carat" type="range" min={CARAT_MIN} max={CARAT_MAX} step={0.05} value={spec.carat}
                        onChange={(e) => set('carat', parseFloat(e.target.value))}
                        className="mt-4 w-full accent-[#a8823f] h-2 cursor-pointer" />
                      <div className="mt-3 flex flex-wrap gap-2">
                        {[0.5, 1, 1.5, 2, 3].map((c) => (
                          <button key={c} type="button" onClick={() => set('carat', c)}
                            className={`h-9 px-3 rounded-full border font-body text-xs ${Math.abs(spec.carat - c) < 0.01 ? 'border-dlv-gold bg-white' : 'border-black/10'}`}>{c} ct</button>
                        ))}
                      </div>
                    </div>
                    <p className="font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted mt-7 mb-3">True size on a finger</p>
                    <CaratScale shape={spec.shape} carat={spec.carat} />
                    <p className="font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted mt-7">Clarity</p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {CLARITIES.map((c) => (
                        <button key={c.id} type="button" onClick={() => set('clarity', c.id)} aria-pressed={spec.clarity === c.id}
                          className={`${chip(spec.clarity === c.id)} rounded-xl p-4`}>
                          <span className="block font-display text-[22px] leading-none">{c.id}</span>
                          <span className="block font-body text-xs text-dlv-muted mt-1.5">{c.note}</span>
                        </button>
                      ))}
                    </div>
                    <p className="font-body text-xs text-dlv-muted mt-4">All four grades look clean to the eye. Clarity changes the grading report and the price, not what you see on the finger.</p>
                  </section>
                )}

                {step === 2 && (
                  <section>
                    <h2 className="font-display text-[34px] font-light">Band &amp; metal</h2>
                    <p className="font-body text-sm text-dlv-muted mt-1">How the stone is set, and in which gold.</p>
                    <div className="mt-6 grid grid-cols-2 gap-3">
                      {BANDS.map((b) => (
                        <button key={b.id} type="button" onClick={() => set('band', b.id)} aria-pressed={spec.band === b.id}
                          className={`${chip(spec.band === b.id)} rounded-xl p-4`}>
                          <span className="block font-display text-[21px] leading-tight">{b.name}</span>
                          <span className="block font-body text-xs text-dlv-muted mt-1.5">{b.note}</span>
                        </button>
                      ))}
                    </div>
                    <p className="font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted mt-7">Metal colour</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(Object.keys(METAL_LABEL) as Metal[]).map((m) => (
                        <button key={m} type="button" onClick={() => set('metal', m)} aria-pressed={spec.metal === m}
                          className={`${chip(spec.metal === m)} flex items-center gap-2 h-11 px-4 rounded-full font-body text-sm`}>
                          <span className="h-4 w-4 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${SWATCH[m]} 55%, #6b5330)` }} />
                          {METAL_LABEL[m]}
                        </button>
                      ))}
                    </div>
                    <p className="font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted mt-6">Purity</p>
                    <div className="mt-3 flex gap-2">
                      {([14, 18] as const).map((k) => (
                        <button key={k} type="button" onClick={() => set('karat', k)} aria-pressed={spec.karat === k}
                          className={`${chip(spec.karat === k)} h-11 px-5 rounded-full font-body text-sm`}>{k}KT gold</button>
                      ))}
                    </div>
                    <label className="block mt-6">
                      <span className="font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted">Ring size (Indian)</span>
                      <select id="ring-size" value={spec.size} onChange={(e) => set('size', e.target.value)} className="mt-2 block h-11 w-40 rounded-md border border-black/15 bg-white px-3 text-base font-body">
                        {RING_SIZES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </label>
                  </section>
                )}

                {step === 3 && (
                  <section>
                    <h2 className="font-display text-[34px] font-light">Your ring</h2>
                    <label className="mt-5 block rounded-xl bg-white/70 border border-black/5 p-4">
                      <span className="flex items-baseline justify-between font-body text-[11px] tracking-[0.3em] uppercase text-dlv-muted">
                        Engraving inside the band <span className="normal-case tracking-normal">Free · {(spec.engraving ?? '').length}/{ENGRAVING_MAX}</span>
                      </span>
                      <input type="text" value={spec.engraving ?? ''} maxLength={ENGRAVING_MAX} placeholder="A name, a date, a word…"
                        onChange={(e) => set('engraving', e.target.value.replace(/[<>]/g, ''))}
                        className="mt-2 block w-full h-11 rounded-md border border-black/15 bg-white px-3 font-display italic text-lg" />
                      <span className="mt-1.5 block font-body text-xs text-dlv-muted">Watch it appear inside the ring above.</span>
                    </label>
                    <dl className="mt-5 divide-y divide-black/10 border-y border-black/10 font-body text-sm">
                      {[
                        ['Shape', shapeName, 0],
                        ['Centre stone', `${spec.carat.toFixed(2)} ct lab-grown · ${spec.clarity}`, 1],
                        ['Setting', `${band.name}${band.stones ? ` · ${band.stones} more diamonds` : ''}`, 2],
                        ['Metal', `${spec.karat}KT ${METAL_LABEL[spec.metal]} · about ${product.goldWeight} g`, 2],
                        ['Ring size', `${spec.size} (Indian)`, 2],
                        ...(spec.engraving ? [['Engraving', `“${spec.engraving}”`, 3]] : []),
                      ].map(([k, v, s]) => (
                        <div key={k as string} className="flex items-center justify-between gap-4 py-3">
                          <dt className="text-dlv-muted">{k}</dt>
                          <dd className="text-right">{v} <button type="button" onClick={() => setStep(s as number)} className="ml-2 text-dlv-gold underline-offset-2 hover:underline">Edit</button></dd>
                        </div>
                      ))}
                    </dl>
                    <button type="button" onClick={request} className="mt-6 w-full h-12 bg-dlv-ink text-dlv-ivory font-body text-[13px] tracking-[0.18em] uppercase hover:bg-dlv-gold transition flex items-center justify-center gap-2">
                      <Check className="h-4 w-4" /> Request this design
                    </button>
                    <p className="font-body text-xs text-dlv-muted mt-3 text-center">Opens WhatsApp with your design filled in. We confirm the final price and delivery date before anything is charged.</p>
                    {!asking ? (
                      <button type="button" onClick={() => setAsking(true)} className="mt-3 w-full h-11 border border-dlv-ink/20 font-body text-[12px] tracking-[0.16em] uppercase hover:border-dlv-ink transition">
                        Or send it as an enquiry
                      </button>
                    ) : (
                      <EnquiryForm className="mt-4" source="builder" details={designLines().slice(1).join('\n')} whatsappText={requestText()}
                        messageLabel="Anything else about the ring?" messagePlaceholder="Occasion, deadline, budget…" submitLabel="Send my design" />
                    )}
                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <Link href={`/try-on?d=${code}`} className="inline-flex h-12 items-center justify-center gap-2 border border-dlv-ink/20 font-body text-[13px] tracking-[0.16em] uppercase hover:border-dlv-ink transition">
                        <Camera className="h-4 w-4" /> Try it on
                      </Link>
                      <DropHint name="ring I designed" path={`/custom-builder?d=${code}`} />
                    </div>
                    <div className="mt-5"><PriceBreakdown product={product} /></div>
                  </section>
                )}
              </motion.div>
            </AnimatePresence>

            {/* price + navigation */}
            <div className="mt-8 pt-5 border-t border-black/10 flex items-center justify-between gap-4">
              <div>
                <p className="font-body text-[10px] tracking-[0.3em] uppercase text-dlv-muted">Estimated price</p>
                <motion.p key={price} initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }} className="font-display text-[30px] sm:text-[34px] font-light leading-none mt-1">{formatINR(price)}</motion.p>
                <p className="font-body text-[11px] text-dlv-muted mt-1">incl. GST · today’s gold rate</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} aria-label="Previous step"
                  className="h-12 w-12 grid place-items-center border border-black/15 disabled:opacity-30 hover:border-dlv-gold transition">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                {step < STEPS.length - 1 && (
                  <button type="button" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                    className="h-12 px-5 sm:px-6 bg-dlv-ink text-dlv-ivory font-body text-[12px] tracking-[0.18em] uppercase hover:bg-dlv-gold transition flex items-center gap-2">
                    {STEPS[step + 1]} <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-10 flex items-center justify-center gap-2 font-body text-xs text-dlv-muted">
          <ShieldCheck className="h-4 w-4 text-dlv-gold" /> CVD lab-grown diamonds · IGI report from one carat · BIS hallmarked gold
        </p>
      </div>
    </main>
  );
}
