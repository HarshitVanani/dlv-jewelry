'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

/**
 * Scroll-driven film. A clip is stored as numbered still frames
 * (/public/sequences/<name>/001.webp, 002.webp …). Scrolling through the section
 * plays the film forwards and backwards at the visitor's own speed.
 *
 * Why it feels smooth:
 *  - The film follows the scroll with a short glide (like a camera on a slider),
 *    so a flick of the wheel or a swipe never makes it jump.
 *  - Between two stored frames it blends them, so even slow scrolling never steps.
 *  - Frames are decoded before they are needed, and nothing in React re-renders
 *    while scrolling: canvas, captions and progress rail are updated directly.
 *
 * Works with any clip: export frames from a video with
 *   ffmpeg -i clip.mp4 -vf "fps=30,scale=1200:-2" -c:v libwebp -quality 80 public/sequences/<name>/%03d.webp
 */

export interface Caption {
  from: number; // 0..1 scroll progress where it appears
  to: number;   // and where it disappears
  eyebrow?: string;
  title: string;
  text?: string;
  cta?: { label: string; href: string };
  big?: boolean;
}

interface Props {
  id?: string;
  dir: string;      // e.g. /sequences/assemble
  count: number;    // number of frames
  ext?: string;
  bg: string;       // must match the frames' background so the canvas edges disappear
  captions: Caption[];
  screens?: number; // how many screen-heights of scrolling the film lasts
  glide?: number;   // seconds the film takes to catch up with the scroll (0 = instant)
}

const pad = (n: number) => String(n).padStart(3, '0');
type Frame = HTMLImageElement | ImageBitmap;
const fw = (f: Frame) => ('naturalWidth' in f ? f.naturalWidth : f.width);
const fh = (f: Frame) => ('naturalHeight' in f ? f.naturalHeight : f.height);

export default function ScrollSequence({ id, dir, count, ext = 'webp', bg, captions, screens = 3.2, glide = 0.22 }: Props) {
  const section = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const capEls = useRef<(HTMLDivElement | null)[]>([]);
  const frames = useRef<(Frame | null)[]>([]);
  const [ready, setReady] = useState(false);

  // live values, outside React so scrolling never re-renders the page
  const st = useRef({ target: 0, shown: -1, drawn: '', dirty: true });

  /* ---------- loading ---------- */
  useEffect(() => {
    frames.current = new Array(count).fill(null);
    let cancelled = false;
    const load = async (i: number) => {
      if (frames.current[i] || cancelled) return;
      try {
        const img = new Image();
        img.src = `${dir}/${pad(i + 1)}.${ext}`;
        await img.decode(); // decoded off the main thread, so drawing never stalls
        let f: Frame = img;
        if ('createImageBitmap' in window) {
          try { f = await createImageBitmap(img); } catch { /* keep the <img> */ }
        }
        if (!cancelled) { frames.current[i] = f; st.current.dirty = true; }
      } catch { /* missing frame: neighbours cover for it */ }
    };
    load(0).then(() => { if (!cancelled) setReady(true); });

    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // coarse pass first (every 6th frame) so scrubbing works at once, then fill in
      const coarse = [...Array(count).keys()].filter((i) => i % 6 === 0);
      const rest = [...Array(count).keys()].filter((i) => i % 6 !== 0);
      for (const list of [coarse, rest]) {
        for (let k = 0; k < list.length; k += 8) await Promise.all(list.slice(k, k + 8).map(load));
      }
    }, { rootMargin: '200% 0px' });
    if (section.current) io.observe(section.current);
    return () => {
      cancelled = true;
      io.disconnect();
      frames.current.forEach((f) => { if (f && 'close' in f) f.close(); });
    };
  }, [dir, count, ext]);

  /* ---------- drawing loop ---------- */
  useEffect(() => {
    const cv = canvas.current, box = holder.current, el = section.current;
    if (!cv || !box || !el) return;
    const ctx = cv.getContext('2d', { alpha: false });
    if (!ctx) return;
    ctx.imageSmoothingQuality = 'high';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(box.clientWidth * dpr);
      cv.height = Math.round(box.clientHeight * dpr);
      ctx.imageSmoothingQuality = 'high';
      st.current.dirty = true;
    };
    const readScroll = () => {
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      st.current.target = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
    };

    // nearest loaded frame to i (searching outwards)
    const near = (i: number): Frame | null => {
      for (let d = 0; d < count; d++) {
        const a = frames.current[i - d] ?? null; if (a) return a;
        const b = frames.current[i + d] ?? null; if (b) return b;
      }
      return null;
    };
    const fit = (f: Frame) => {
      const s = Math.min(cv.width / fw(f), cv.height / fh(f));
      const w = fw(f) * s, h = fh(f) * s;
      return [(cv.width - w) / 2, (cv.height - h) / 2, w, h] as const;
    };

    const paint = (p: number) => {
      const pos = p * (count - 1);
      const i = Math.floor(pos), t = pos - i;
      const a = frames.current[i] ?? near(i);
      const b = t > 0.001 ? frames.current[i + 1] ?? null : null;
      ctx.globalAlpha = 1;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cv.width, cv.height);
      if (!a) return;
      ctx.drawImage(a, ...fit(a));
      if (b) { ctx.globalAlpha = t; ctx.drawImage(b, ...fit(b)); ctx.globalAlpha = 1; } // blend to the next frame
    };

    const edge = 0.045;
    const ease = (x: number) => x * x * (3 - 2 * x);
    const ui = (p: number) => {
      if (rail.current) rail.current.style.transform = `scaleY(${p})`;
      captions.forEach((c, k) => {
        const n = capEls.current[k];
        if (!n) return;
        const a = ease(Math.max(0, Math.min(1, (p - c.from) / edge, (c.to - p) / edge)));
        n.style.opacity = String(a);
        n.style.transform = `translate3d(0, ${(1 - a) * 18}px, 0)`;
        n.style.pointerEvents = a > 0.5 ? 'auto' : 'none';
        n.setAttribute('aria-hidden', String(a < 0.5));
      });
    };

    let raf = 0, last = performance.now(), visible = true;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      readScroll();
      const s = st.current;
      if (s.shown < 0 || reduce || glide <= 0) s.shown = s.target;
      else {
        // frame-rate independent glide towards the scroll position
        const k = 1 - Math.exp(-dt / (glide / 3));
        s.shown += (s.target - s.shown) * k;
        if (Math.abs(s.target - s.shown) < 0.00015) s.shown = s.target;
      }
      const key = s.shown.toFixed(5);
      if (key === s.drawn && !s.dirty) return; // nothing changed: skip the draw
      s.drawn = key;
      s.dirty = false;
      paint(s.shown);
      ui(s.shown);
    };

    const vis = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) st.current.dirty = true; });
    vis.observe(el);
    const ro = new ResizeObserver(size);
    ro.observe(box);
    size();
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); vis.disconnect(); ro.disconnect(); };
  }, [count, bg, captions, glide]);

  return (
    <section id={id} ref={section} className="relative" style={{ height: `${screens * 100}svh`, background: bg }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={holder} className="absolute inset-x-0 top-16 bottom-[36%] lg:top-20 lg:bottom-0 lg:left-[36%] [mask-image:radial-gradient(85%_80%_at_50%_50%,#000_70%,transparent_100%)]">
          <canvas ref={canvas} className="h-full w-full" aria-hidden="true" />
        </div>

        <div className="absolute inset-x-0 bottom-0 top-[60%] lg:top-0 lg:right-[52%] flex items-start lg:items-center px-6 sm:px-10 lg:pl-16 xl:pl-24">
          <div className="relative w-full max-w-md min-h-[200px]">
            {captions.map((c, k) => (
              <div
                key={c.title}
                ref={(n) => { capEls.current[k] = n; }}
                className="absolute inset-x-0 top-0 lg:top-1/2 lg:-translate-y-1/2 will-change-[opacity,transform]"
                style={{ opacity: k === 0 ? 1 : 0, pointerEvents: k === 0 ? 'auto' : 'none' }}
                aria-hidden={k !== 0}
              >
                <div>
                  {c.eyebrow && <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">{c.eyebrow}</p>}
                  <h2 className={`font-display font-light leading-[1.0] mt-3 ${c.big ? 'text-[clamp(44px,6vw,84px)]' : 'text-[clamp(34px,4vw,54px)]'}`}>{c.title}</h2>
                  {c.text && <p className="font-body mt-4 text-[16px] sm:text-[17px] leading-relaxed text-dlv-muted">{c.text}</p>}
                  {c.cta && (
                    <Link href={c.cta.href} className="mt-7 inline-flex h-12 items-center bg-dlv-ink px-8 font-body text-[13px] tracking-[0.18em] uppercase text-dlv-ivory transition hover:bg-dlv-gold">
                      {c.cta.label}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* progress rail */}
        <div className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 h-40 w-px bg-dlv-ink/10" aria-hidden="true">
          <div ref={rail} className="absolute inset-0 origin-top bg-dlv-gold will-change-transform" style={{ transform: 'scaleY(0)' }} />
        </div>
        {!ready && <p className="absolute bottom-4 left-1/2 -translate-x-1/2 font-body text-xs text-dlv-muted">Loading…</p>}
      </div>
    </section>
  );
}
