'use client';

/* The try-on drives a camera, WebGL and MediaPipe trackers imperatively: effects call the
   camera/photo routines declared further down, and refs mirror the latest state for the
   animation loop. These React Compiler rules don't fit that style, so they are off here. */
/* eslint-disable react-hooks/immutability, react-hooks/refs, react-hooks/set-state-in-effect */

import { useRates } from '@/lib/rates';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Camera, ImageUp, RefreshCw, Rotate3D, Download, X, ShieldCheck, Loader2 } from 'lucide-react';
import { formatINR, priceOf, renderSrc, sampleById, type Metal, type Product } from '@/lib/catalog';
import { useCatalog } from '@/lib/catalog-context';
import { useWhatsApp } from '@/lib/site-context';
import { decodeSpec, specToProduct } from '@/lib/custom';
import PriceBreakdown from '@/components/store/PriceBreakdown';
import DropHint from '@/components/store/DropHint';
import type { Mode, Finger, TryOnStage, PhotoPiece } from '@/lib/tryon/TryOnStage';
import { cutoutFor, pieceSizeMM } from '@/lib/photo/cutout';
import { metalView } from '@/lib/photo/recolour';
import { LandmarkSmoother, Tracker, type Kind, type Results } from '@/lib/tryon/mediapipe';

const MODES: { id: Mode; label: string; tracker: Kind; tip: string; kinds: Product['kind'][] }[] = [
  { id: 'ring', label: 'Rings', tracker: 'hands', tip: 'Hold up the back of your hand, fingers slightly apart.', kinds: ['ring'] },
  { id: 'bracelet', label: 'Bracelets', tracker: 'hands', tip: 'Show your hand and wrist, sleeve pulled back.', kinds: ['bracelet'] },
  { id: 'earrings', label: 'Earrings', tracker: 'face_mesh', tip: 'Look at the camera, hair behind your ears, then turn slowly.', kinds: ['studs', 'drops'] },
  { id: 'necklace', label: 'Pendants', tracker: 'pose', tip: 'Step back so your face and both shoulders are in the frame.', kinds: ['pendant'] },
];
const METALS: { id: Metal; label: string; swatch: string }[] = [
  { id: 'yellow', label: 'Yellow', swatch: '#d4a84b' },
  { id: 'rose', label: 'Rose', swatch: '#d79a86' },
  { id: 'white', label: 'White', swatch: '#d9d9d6' },
];
const FINGER_LIST: { id: Finger; label: string }[] = [
  { id: 'index', label: 'Index' }, { id: 'middle', label: 'Middle' }, { id: 'ring', label: 'Ring' }, { id: 'little', label: 'Little' },
];
const modeFor = (p: Product): Mode => MODES.find((m) => m.kinds.includes(p.kind))!.id;

const CAPTURE_SECONDS = 3.2;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((res, rej) => {
    const t = setTimeout(() => rej(Object.assign(new Error('timeout'), { name: 'Timeout' })), ms);
    p.then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); });
  });
}
const CAPTURE_FPS = 14;

export default function TryOn() {
  useRates(); // re-render when live gold rates arrive
  const whatsappLink = useWhatsApp();
  const { products: PRODUCTS, byId: liveById } = useCatalog();
  const byId = (id: string) => liveById(id) ?? sampleById(id); // a piece removed from the shop still opens (as the sample)
  const [mode, setMode] = useState<Mode>('ring');
  const [productId, setProductId] = useState('rg-solitaire-round');
  const [metal, setMetal] = useState<Metal>('yellow');
  const [finger, setFinger] = useState<Finger>('ring');
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [phase, setPhase] = useState<'idle' | 'loading' | 'live' | 'photo' | 'error'>('idle');
  const [error, setError] = useState('');
  const [step, setStep] = useState('');
  const [found, setFound] = useState(false);
  const [capturing, setCapturing] = useState(0); // 0..1 progress
  const [spin, setSpin] = useState<string[] | null>(null);

  const video = useRef<HTMLVideoElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const photoImg = useRef<HTMLImageElement | null>(null);
  const stage = useRef<TryOnStage | null>(null);
  const trackers = useRef<Partial<Record<Kind, Tracker>>>({});
  const stream = useRef<MediaStream | null>(null);
  const smoother = useRef(new LandmarkSmoother(1.0, 4));
  const loop = useRef(0);
  const capture = useRef<{ frames: string[]; until: number; next: number } | null>(null);
  const lumCanvas = useRef<HTMLCanvasElement | null>(null);
  const frameNo = useRef(0);

  const modeInfo = MODES.find((m) => m.id === mode)!;
  const modeRef = useRef(mode);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  modeRef.current = mode;
  const [custom, setCustom] = useState<{ product: Product; code: string } | null>(null);
  const [autoStart, setAutoStart] = useState(false);
  const product = custom && productId === custom.product.id ? custom.product : byId(productId);
  const choices = [...(custom && mode === 'ring' ? [custom.product] : []), ...PRODUCTS.filter((p) => modeInfo.kinds.includes(p.kind))];
  const mirrored = phase === 'live' && facing === 'user';

  // open on the product in the link (?p=rg-halo-round)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get('p');
    const p = id ? PRODUCTS.find((x) => x.id === id) : undefined;
    const m = MODES.find((x) => x.id === q.get('m'));
    let pick = p;
    if (!pick && m) pick = PRODUCTS.find((x) => m.kinds.includes(x.kind));
    const code = q.get('d');
    const spec = decodeSpec(code);
    if (spec && code) {
      const cp = { ...specToProduct(spec), name: 'Your custom ring' };
      setCustom({ product: cp, code });
      pick = cp;
    }
    if (!pick) pick = PRODUCTS.find((x) => x.kind === 'ring'); // the shop's own first ring
    if (pick) {
      setMode(modeFor(pick)); setProductId(pick.id);
      const wantMetal = q.get('metal') as Metal | null;
      setMetal(wantMetal && ['yellow', 'rose', 'white'].includes(wantMetal) ? wantMetal : pick.metal);
    }
    if (q.get('start') === '1') setAutoStart(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- read the link once
  useEffect(() => { if (autoStart) { setAutoStart(false); void startCamera(); } }, [autoStart, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const getStage = useCallback(async () => {
    if (!stage.current) {
      const { TryOnStage } = await import('@/lib/tryon/TryOnStage');
      stage.current = new TryOnStage();
      stage.current.flipHand = true; // tracker labels assume a mirrored picture; ours is not
      stage.current.canvas.className = 'absolute inset-0 h-full w-full object-cover pointer-events-none';
      stage.current.setPhotoPiece(photoPiece.current);
    }
    const s = stage.current;
    if (holder.current && s.canvas.parentElement !== holder.current) holder.current.appendChild(s.canvas);
    return s;
  }, []);

  const getTracker = useCallback(async (k: Kind) => {
    if (!trackers.current[k]) {
      const t = new Tracker(k);
      await t.init();
      trackers.current[k] = t;
    }
    return trackers.current[k]!;
  }, []);

  // keep the 3D piece in step with the choices
  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    s.setProduct(product, metal, mode);
    s.setFinger(finger);
    smoother.current.reset();
    if (phase === 'photo') void runPhoto();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, mode]);
  useEffect(() => { stage.current?.setMetal(metal); if (phase === 'photo') void runPhoto(); }, [metal]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { stage.current?.setFinger(finger); if (phase === 'photo') void runPhoto(); }, [finger]); // eslint-disable-line react-hooks/exhaustive-deps

  // earrings and pendants: hang the product's own photo (cut out) instead of the 3D piece
  const [look, setLook] = useState<'photo' | '3d'>('photo');
  const [photoState, setPhotoState] = useState<'none' | 'loading' | 'ready' | 'poor'>('none');
  const photoPiece = useRef<PhotoPiece | null>(null);
  const photoCapable = (mode === 'earrings' || mode === 'necklace') && !!product.images?.length;
  useEffect(() => {
    let live = true;
    const apply = (piece: PhotoPiece | null) => {
      photoPiece.current = piece;
      const s = stage.current;
      if (!s) return;
      s.setPhotoPiece(piece);
      s.setProduct(product, metal, mode);
      s.setFinger(finger);
      if (phaseRef.current === 'photo') void runPhoto();
    };
    const pr = photoCapable && look === 'photo' ? cutoutFor(product, metal) : null;
    if (!pr) { setPhotoState('none'); if (photoPiece.current) apply(null); return; }
    setPhotoState('loading');
    pr.then((c) => {
      if (!live) return;
      if (c.quality !== 'good') { setPhotoState('poor'); apply(null); return; }
      const mm = pieceSizeMM(product, c.w / c.h);
      apply({ url: c.url, forId: product.id, metal, mmW: mm.w, mmH: mm.h, anchor: c.anchor, centred: product.kind === 'studs' });
      setPhotoState('ready');
    }).catch(() => { if (live) { setPhotoState('poor'); apply(null); } });
    return () => { live = false; };
  }, [productId, metal, mode, look, photoCapable]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Room brightness → how bright the gold should look. */
  const measureLight = (src: CanvasImageSource) => {
    const c = (lumCanvas.current ??= document.createElement('canvas'));
    c.width = c.height = 16;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) return;
    g.drawImage(src, 0, 0, 16, 16);
    const d = g.getImageData(0, 0, 16, 16).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const lum = sum / (d.length / 4) / 255;
    stage.current?.setExposure(Math.min(1.25, Math.max(0.62, 0.72 + (lum - 0.42) * 1.1)));
  };

  const smoothResults = (r: Results, now: number): Results => {
    if (r.hands?.[0]) return { hands: [{ ...r.hands[0], landmarks: smoother.current.apply(r.hands[0].landmarks, now) }] };
    if (r.face) return { face: smoother.current.apply(r.face, now) };
    if (r.pose) return { pose: smoother.current.apply(r.pose, now) };
    smoother.current.reset();
    return r;
  };

  const composite = (src: HTMLVideoElement | HTMLImageElement, w: number, h: number, mirror: boolean) => {
    const max = 900;
    const k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    const g = c.getContext('2d')!;
    if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); }
    g.drawImage(src, 0, 0, c.width, c.height);
    if (stage.current) g.drawImage(stage.current.canvas, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86);
  };

  const stopCamera = () => {
    cancelAnimationFrame(loop.current);
    loop.current = 0;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };

  const startCamera = async (face = facing) => {
    setError('');
    setPhase('loading');
    stopCamera();
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('nocam'), { name: 'NotSupported' });
      setStep('Waiting for camera permission…');
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      stream.current = st;
      const v = video.current!;
      v.srcObject = st;
      await v.play();
      setStep('Loading the try-on engine… (first time takes a few seconds)');
      const [s] = await withTimeout(Promise.all([getStage(), getTracker(modeInfo.tracker)]), 45000);
      s.setSize(v.videoWidth, v.videoHeight);
      s.setProduct(product, metal, mode);
      s.setFinger(finger);
      smoother.current.reset();
      setPhase('live');
      let busy = false;
      const tick = async () => {
        loop.current = requestAnimationFrame(tick);
        if (busy || v.readyState < 2) return;
        busy = true;
        try {
          if (v.videoWidth && (s.canvas.width !== v.videoWidth || s.canvas.height !== v.videoHeight)) s.setSize(v.videoWidth, v.videoHeight);
          const tr = trackers.current[MODES.find((m) => m.id === modeRef.current)!.tracker];
          if (!tr) { busy = false; return; } // tracker for the new mode still loading
          const now = performance.now();
          const r = smoothResults(await tr.run(v), now);
          if (frameNo.current++ % 15 === 0) measureLight(v);
          s.update(r);
          setFound(s.visible);
          const cap = capture.current;
          if (cap) {
            if (now >= cap.next) { cap.frames.push(composite(v, v.videoWidth, v.videoHeight, face === 'user')); cap.next = now + 1000 / CAPTURE_FPS; }
            setCapturing(Math.min(1, 1 - (cap.until - now) / (CAPTURE_SECONDS * 1000)));
            if (now >= cap.until) { capture.current = null; setCapturing(0); setSpin(cap.frames); }
          }
        } catch { /* skip a frame */ }
        busy = false;
      };
      loop.current = requestAnimationFrame(tick);
    } catch (e) {
      stopCamera();
      setPhase('error');
      const name = (e as Error).name;
      setError(
        name === 'NotAllowedError' ? 'Camera permission was blocked. Allow the camera for this site in your browser settings, or upload a photo instead.'
        : name === 'NotFoundError' ? 'No camera found on this device. You can upload a photo instead.'
        : name === 'Timeout' ? 'The try-on engine is taking too long to load. Check your internet connection and try again.'
        : name === 'NotSupported' ? 'This browser cannot open the camera here. Try Chrome or Safari, or upload a photo instead.'
        : `Could not start the try-on (${(e as Error).message || name}). Try again or upload a photo instead.`,
      );
    }
  };

  // switch tracker when the mode changes while live
  useEffect(() => {
    if (phase !== 'live') return;
    void getTracker(modeInfo.tracker);
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const runPhoto = async () => {
    const img = photoImg.current;
    if (!img) return;
    const [s, t] = await Promise.all([getStage(), getTracker(modeInfo.tracker)]);
    s.setSize(img.naturalWidth, img.naturalHeight);
    s.setProduct(product, metal, mode);
    s.setFinger(finger);
    measureLight(img);
    // trackers settle over a few frames, so look at the photo up to 4 times
    let r: Results = {};
    for (let k = 0; k < 4; k++) {
      r = await t.run(img);
      if (r.hands?.length || r.face || r.pose) { if (k > 0) break; }
    }
    s.update(r);
    setFound(s.visible);
  };

  const onPhoto = async (file: File) => {
    stopCamera();
    setError('');
    setPhase('loading');
    setStep('Reading your photo…');
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();
    photoImg.current = img;
    const bg = holder.current?.querySelector('img[data-photo]') as HTMLImageElement | null;
    if (bg) bg.src = img.src;
    setPhase('photo');
    try { await withTimeout(runPhoto(), 45000); } catch { setPhase('error'); setError('Could not read that photo. Try another one.'); }
  };

  const takePhoto = () => {
    let url = '';
    if (phase === 'live' && video.current) url = composite(video.current, video.current.videoWidth, video.current.videoHeight, facing === 'user');
    else if (phase === 'photo' && photoImg.current) url = composite(photoImg.current, photoImg.current.naturalWidth, photoImg.current.naturalHeight, false);
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `dlv-try-on-${product.id}.jpg`;
    a.click();
  };

  const start360 = () => {
    if (phase !== 'live') return;
    const now = performance.now();
    capture.current = { frames: [], until: now + CAPTURE_SECONDS * 1000, next: now };
    setCapturing(0.001);
  };

  useEffect(() => () => { stopCamera(); Object.values(trackers.current).forEach((t) => t?.close()); stage.current?.dispose(); }, []);

  const pickMode = (m: Mode) => {
    setMode(m);
    const kinds = MODES.find((x) => x.id === m)!.kinds;
    const first = PRODUCTS.find((p) => kinds.includes(p.kind)) ?? sampleById(({ ring: 'rg-solitaire-round', bracelet: 'br-tennis-classic', earrings: 'er-studs-round', necklace: 'pd-halo-round' } as const)[m]);
    setProductId(first.id);
    setMetal(first.metal);
  };

  return (
    <main className="min-h-screen bg-dlv-ivory pt-[calc(5rem+var(--bar-h,0px))] lg:pt-[calc(6rem+var(--bar-h,0px))] pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="font-body text-[11px] tracking-[0.42em] uppercase text-dlv-gold">Virtual try-on</p>
        <h1 className="font-display font-light text-[clamp(34px,5vw,56px)] leading-none mt-2">See it on you</h1>

        <div role="tablist" aria-label="What to try on" className="mt-6 flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {MODES.map((m) => (
            <button key={m.id} role="tab" aria-selected={mode === m.id} type="button" onClick={() => pickMode(m.id)}
              className={`h-10 shrink-0 rounded-full px-5 font-body text-[13px] tracking-wide border transition ${mode === m.id ? 'bg-dlv-ink text-dlv-ivory border-dlv-ink' : 'border-dlv-ink/15 text-dlv-ink hover:border-dlv-ink/40'}`}>
              {m.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* stage */}
          <div className="relative overflow-hidden rounded-2xl bg-[#1b1714] aspect-[3/4] sm:aspect-[4/3]">
            <div ref={holder} className="absolute inset-0" style={{ transform: mirrored ? 'scaleX(-1)' : undefined }}>
              <video ref={video} playsInline muted className={`absolute inset-0 h-full w-full object-cover ${phase === 'live' ? '' : 'hidden'}`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-photo alt="" className={`absolute inset-0 h-full w-full object-cover ${phase === 'photo' ? '' : 'hidden'}`} />
            </div>

            {(phase === 'idle' || phase === 'error') && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-dlv-ivory">
                {product.id.startsWith('custom') ? null : <>{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={renderSrc(product)} alt="" className="h-36 w-36 object-contain opacity-90" /></>}
                <p className="font-display text-3xl font-light">Try the {product.name}</p>
                <p className="max-w-sm font-body text-sm text-white/70">{modeInfo.tip}</p>
                {error && <p role="alert" className="max-w-sm font-body text-sm text-[#f3c2b2]">{error}</p>}
                <div className="flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={() => startCamera()} className="inline-flex h-12 items-center gap-2 rounded-full bg-dlv-ivory px-6 font-body text-[13px] tracking-[0.14em] uppercase text-dlv-ink">
                    <Camera className="h-4 w-4" /> Start camera
                  </button>
                  <label className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-white/30 px-6 font-body text-[13px] tracking-[0.14em] uppercase">
                    <ImageUp className="h-4 w-4" /> Upload photo
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && onPhoto(e.target.files[0])} />
                  </label>
                </div>
                <p className="flex items-center gap-1.5 font-body text-xs text-white/50"><ShieldCheck className="h-3.5 w-3.5" /> Works on your device. Nothing is uploaded or saved.</p>
              </div>
            )}

            {phase === 'loading' && (
              <div className="absolute inset-0 grid place-items-center text-dlv-ivory">
                <p className="flex items-center gap-2 font-body text-sm"><Loader2 className="h-4 w-4 animate-spin" /> {step || 'Getting the mirror ready…'}</p>
              </div>
            )}

            {(phase === 'live' || phase === 'photo') && (
              <>
                {!found && (
                  <p className="absolute left-1/2 top-4 w-max max-w-[88%] -translate-x-1/2 rounded-2xl bg-black/55 px-4 py-2 text-center font-body text-xs leading-snug text-white backdrop-blur">
                    {phase === 'photo' ? 'Could not find it in this photo. Try another.' : modeInfo.tip}
                  </p>
                )}
                {capturing > 0 && (
                  <div className="absolute inset-x-6 top-4">
                    <p className="text-center font-body text-xs text-white mb-2">Turn slowly…</p>
                    <div className="h-1 rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${capturing * 100}%` }} /></div>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 p-4 bg-gradient-to-t from-black/50 to-transparent">
                  {phase === 'live' && (
                    <button type="button" aria-label="Switch camera" onClick={() => { const f = facing === 'user' ? 'environment' : 'user'; setFacing(f); void startCamera(f); }}
                      className="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-white backdrop-blur"><RefreshCw className="h-5 w-5" /></button>
                  )}
                  {phase === 'live' && (
                    <button type="button" onClick={start360} disabled={capturing > 0}
                      className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-dlv-ivory px-5 font-body text-[12px] tracking-[0.12em] uppercase text-dlv-ink disabled:opacity-60">
                      <Rotate3D className="h-4 w-4" /> 360° view
                    </button>
                  )}
                  <button type="button" aria-label="Save photo" onClick={takePhoto} className="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-white backdrop-blur"><Download className="h-5 w-5" /></button>
                  <button type="button" aria-label="Stop" onClick={() => { stopCamera(); setPhase('idle'); setFound(false); }} className="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-white backdrop-blur"><X className="h-5 w-5" /></button>
                </div>
              </>
            )}

            {spin && <SpinViewer frames={spin} onClose={() => setSpin(null)} name={product.id} />}
          </div>

          {/* controls */}
          <aside className="space-y-6">
            <div>
              <p className="font-body text-xs tracking-[0.3em] uppercase text-dlv-muted">Piece</p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {choices.map((p) => (
                  <button key={p.id} type="button" onClick={() => { setProductId(p.id); setMetal(p.metal); }} aria-pressed={p.id === productId} title={p.name}
                    className={`aspect-square rounded-xl border bg-white p-1 transition ${p.id === productId ? 'border-dlv-gold ring-2 ring-dlv-gold/30' : 'border-dlv-ink/10'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.id.startsWith('custom') ? <span className="grid h-full w-full place-items-center text-center font-display text-[13px] leading-tight">Your<br />design</span> : <img src={renderSrc(p)} alt={p.name} className="h-full w-full object-contain" />}
                  </button>
                ))}
              </div>
              <p className="mt-3 font-display text-2xl">{product.name}</p>
              <p className="font-body text-sm text-dlv-muted">{formatINR(priceOf(product))} · sample price</p>
              <div className="mt-2"><PriceBreakdown product={product} /></div>
            </div>

            <div>
              <p className="font-body text-xs tracking-[0.3em] uppercase text-dlv-muted">Metal</p>
              <div role="radiogroup" aria-label="Metal" className="mt-3 flex gap-2">
                {METALS.map((m) => {
                  const off = photoCapable && look === 'photo' && photoState !== 'poor' && metalView(product, m.id).kind === 'none';
                  return (
                  <button key={m.id} type="button" role="radio" aria-checked={metal === m.id} onClick={() => setMetal(m.id)} disabled={off}
                    title={off ? `Photographed in ${product.metal} gold only` : undefined}
                    className={`flex h-10 items-center gap-2 rounded-full border px-3 font-body text-[13px] disabled:opacity-35 ${metal === m.id ? 'border-dlv-ink' : 'border-dlv-ink/15'}`}>
                    <span className="h-4 w-4 rounded-full border border-black/10" style={{ background: m.swatch }} /> {m.label}
                  </button>
                  );
                })}
              </div>
            </div>

            {photoCapable && (
              <div>
                <p className="font-body text-xs tracking-[0.3em] uppercase text-dlv-muted">Show</p>
                <div role="radiogroup" aria-label="Show" className="mt-3 flex gap-2">
                  {([['photo', 'Real photo'], ['3d', '3D model']] as const).map(([v, label]) => (
                    <button key={v} type="button" role="radio" aria-checked={look === v} onClick={() => setLook(v)}
                      className={`h-10 rounded-full border px-4 font-body text-[13px] ${look === v ? 'bg-dlv-ink text-dlv-ivory border-dlv-ink' : 'border-dlv-ink/15'}`}>
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 font-body text-xs text-dlv-muted" aria-live="polite">
                  {look === '3d' ? 'A 3D model in the same style as this piece.'
                    : photoState === 'loading' ? 'Preparing the photo of this piece…'
                    : photoState === 'ready' ? 'You are wearing the photo of this very piece.'
                    : 'This photo can’t be placed on you cleanly, so the 3D model in the same style is shown.'}
                </p>
              </div>
            )}

            {mode === 'ring' && (
              <div>
                <p className="font-body text-xs tracking-[0.3em] uppercase text-dlv-muted">Finger</p>
                <div role="radiogroup" aria-label="Finger" className="mt-3 flex gap-2">
                  {FINGER_LIST.map((f) => (
                    <button key={f.id} type="button" role="radio" aria-checked={finger === f.id} onClick={() => setFinger(f.id)}
                      className={`h-10 rounded-full border px-4 font-body text-[13px] ${finger === f.id ? 'bg-dlv-ink text-dlv-ivory border-dlv-ink' : 'border-dlv-ink/15'}`}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <a href={whatsappLink(`Hi DLV, I tried the ${product.name} (${metal} gold) on your website and would like to know more.`)} target="_blank" rel="noreferrer"
                className="inline-flex h-12 items-center justify-center bg-dlv-ink px-6 font-body text-[13px] tracking-[0.16em] uppercase text-dlv-ivory hover:bg-dlv-gold transition">
                Ask about this piece
              </a>
              <DropHint name={product.name.replace(/^Your /, '')} path={custom && product.id === custom.product.id ? `/custom-builder?d=${custom.code}` : `/try-on?p=${product.id}`} />
              <Link href="/#showcase" className="text-center font-body text-sm text-dlv-muted underline underline-offset-4">Back to the collection</Link>
            </div>
            <p className="font-body text-xs leading-relaxed text-dlv-muted">
              A preview of style and scale. Exact ring size is best checked with a sizer or at the store. Works best in good, even light.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

/** Lenskart-style 360°: drag across the recorded turn to look from every angle. */
function SpinViewer({ frames, onClose, name }: { frames: string[]; onClose: () => void; name: string }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const drag = useRef<{ x: number; i: number } | null>(null);
  useEffect(() => {
    if (!auto || frames.length < 2) return;
    let dir = 1, k = 0;
    const id = setInterval(() => { k += dir; if (k >= frames.length - 1 || k <= 0) dir *= -1; setI(k); }, 1000 / CAPTURE_FPS);
    return () => clearInterval(id);
  }, [auto, frames.length]);
  // preload so scrubbing never flickers
  useEffect(() => { frames.forEach((f) => { const im = new Image(); im.src = f; }); }, [frames]);
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const w = (e.currentTarget as HTMLElement).clientWidth;
    const n = Math.round(drag.current.i + ((e.clientX - drag.current.x) / w) * frames.length * 1.2);
    setI(Math.max(0, Math.min(frames.length - 1, n)));
  };
  const save = () => { const a = document.createElement('a'); a.href = frames[i]; a.download = `dlv-360-${name}.jpg`; a.click(); };
  return (
    <div className="absolute inset-0 z-10 bg-black touch-none select-none"
      onPointerDown={(e) => { setAuto(false); drag.current = { x: e.clientX, i }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
      onPointerMove={onMove} onPointerUp={() => (drag.current = null)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={frames[i]} alt="Your 360° try-on" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      <p className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black/55 px-4 py-2 font-body text-xs text-white backdrop-blur whitespace-nowrap">
        <Rotate3D className="inline h-3.5 w-3.5 mr-1.5 -mt-0.5" />Drag to look around
      </p>
      <div className="absolute inset-x-6 bottom-20 h-1 rounded-full bg-white/25"><div className="h-full w-6 -ml-3 rounded-full bg-white" style={{ marginLeft: `${(i / Math.max(1, frames.length - 1)) * 100}%` }} /></div>
      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-3 p-4" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" onClick={save} className="inline-flex h-12 items-center gap-2 rounded-full bg-dlv-ivory px-6 font-body text-[13px] tracking-[0.14em] uppercase text-dlv-ink"><Download className="h-4 w-4" /> Save this view</button>
        <button type="button" onClick={onClose} className="inline-flex h-12 items-center gap-2 rounded-full bg-white/15 px-6 font-body text-[13px] tracking-[0.14em] uppercase text-white backdrop-blur"><X className="h-4 w-4" /> Back to mirror</button>
      </div>
    </div>
  );
}
