'use client';

import type { Metal, Product } from '@/lib/catalog';
import { loadImage, toCanvas } from './pixels';
import { canRecolour, metalView, recolourData } from './recolour';

/**
 * Cuts the piece out of a product photo for the photo try-on (earrings, pendants).
 *
 * Studio jewellery photos are shot on a plain background, so the background is
 * found by growing outwards from the edges of the photo through similar colours.
 * What is left is the piece. For earrings photographed as a pair, one earring is
 * kept (the try-on hangs it on both ears); for pendants the chain above the
 * pendant is trimmed (the try-on draws its own chain). If the background is too
 * busy to separate cleanly, the result is marked "poor" and the 3D piece is used.
 * A transparent PNG uploaded by the owner is used as it is.
 */

export interface Cutout {
  url: string; // PNG with transparency (object URL)
  w: number; h: number; // pixels
  anchor: { x: number; y: number }; // where it hangs from, 0..1 of w/h
  quality: 'good' | 'poor';
  why?: string;
}

type Part = 'earring' | 'pendant';

const dist = (d: Uint8ClampedArray, i: number, r: number, g: number, b: number) => {
  const dr = d[i] - r, dg = d[i + 1] - g, db = d[i + 2] - b;
  return Math.sqrt(dr * dr * 0.9 + dg * dg * 1.2 + db * db * 0.9);
};

function cutCanvas(src: HTMLCanvasElement | HTMLImageElement, part: Part, alreadyClear: boolean): Cutout & { canvas: HTMLCanvasElement } {
  const { c, ctx } = src instanceof HTMLCanvasElement ? { c: src, ctx: src.getContext('2d', { willReadFrequently: true })! } : toCanvas(src, 900);
  const W = c.width, H = c.height, N = W * H;
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const fg = new Uint8Array(N);
  let why = '';

  if (alreadyClear) {
    for (let k = 0; k < N; k++) fg[k] = d[k * 4 + 3] > 40 ? 1 : 0;
  } else {
    // background colour = median of the border
    const border: number[] = [];
    for (let x = 0; x < W; x++) border.push(x, x + (H - 1) * W);
    for (let y = 0; y < H; y++) border.push(y * W, y * W + W - 1);
    const ch = (o: number) => border.map((k) => d[k * 4 + o]).sort((a, b) => a - b)[border.length >> 1];
    const R = ch(0), G = ch(1), B = ch(2);
    const even = border.filter((k) => dist(d, k * 4, R, G, B) < 45).length / border.length;
    if (even < 0.55) why = 'the background is not plain';
    // grow the background from the edges through gently changing colour
    const bg = new Uint8Array(N);
    const stack: number[] = [];
    for (const k of border) if (!bg[k] && dist(d, k * 4, R, G, B) < 60) { bg[k] = 1; stack.push(k); }
    while (stack.length) {
      const k = stack.pop()!;
      const x = k % W, y = (k / W) | 0, i = k * 4;
      const nb = [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, y > 0 ? k - W : -1, y < H - 1 ? k + W : -1];
      for (const q of nb) {
        if (q < 0 || bg[q]) continue;
        const j = q * 4;
        if (dist(d, j, d[i], d[i + 1], d[i + 2]) < 16 && dist(d, j, R, G, B) < 95) { bg[q] = 1; stack.push(q); }
      }
    }
    // soft shadows and fabric folds are only a little darker/lighter than the background:
    // the piece itself stands out much more (metal highlights, dark edges, sparkle)
    const strong = new Uint8Array(N);
    for (let k = 0; k < N; k++) strong[k] = !bg[k] && dist(d, k * 4, R, G, B) > 38 ? 1 : 0;
    // close small gaps (dilate, then erode) so a piece stays in one part
    const dil = new Uint8Array(N);
    for (let k = 0; k < N; k++) { if (!strong[k]) continue; const x = k % W, y = (k / W) | 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H) dil[yy * W + xx] = 1; } }
    for (let k = 0; k < N; k++) {
      if (!dil[k] || bg[k]) { fg[k] = 0; continue; }
      const x = k % W, y = (k / W) | 0;
      let all = 1;
      for (let dy = -2; dy <= 2 && all; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H || !dil[yy * W + xx]) { all = 0; break; } }
      fg[k] = all || strong[k] ? 1 : 0;
    }
  }

  // connected pieces of the foreground
  const lab = new Int32Array(N).fill(-1);
  const comps: { n: number; x0: number; y0: number; x1: number; y1: number }[] = [];
  for (let k = 0; k < N; k++) {
    if (!fg[k] || lab[k] >= 0) continue;
    const id = comps.length, st = [k];
    const cp = { n: 0, x0: W, y0: H, x1: 0, y1: 0 };
    lab[k] = id;
    while (st.length) {
      const q = st.pop()!;
      const x = q % W, y = (q / W) | 0;
      cp.n++; if (x < cp.x0) cp.x0 = x; if (x > cp.x1) cp.x1 = x; if (y < cp.y0) cp.y0 = y; if (y > cp.y1) cp.y1 = y;
      for (const r of [x > 0 ? q - 1 : -1, x < W - 1 ? q + 1 : -1, y > 0 ? q - W : -1, y < H - 1 ? q + W : -1]) if (r >= 0 && fg[r] && lab[r] < 0) { lab[r] = id; st.push(r); }
    }
    comps.push(cp);
  }
  if (!comps.length) throw new Error('No piece found in the photo');
  const biggest = Math.max(...comps.map((x) => x.n));
  // earrings: a pair is two similar pieces; keep the left one. Pendants: keep everything big (chain + pendant)
  let keep: number[];
  if (part === 'earring') {
    const big = comps.map((x, i) => ({ ...x, i })).filter((x) => x.n > biggest * 0.45).sort((a, b) => a.x0 - b.x0);
    keep = [big[0].i];
    // small bits that belong to it (hook, stones) sit inside its box
    const b0 = comps[big[0].i];
    comps.forEach((x, i) => { if (i !== big[0].i && x.n > 12 && x.x0 >= b0.x0 - 4 && x.x1 <= b0.x1 + 4 && x.y0 >= b0.y0 - 30 && x.y1 <= b0.y1 + 4 && (big.length < 2 || x.x1 < big[1].x0)) keep.push(i); });
  } else {
    keep = comps.map((x, i) => (x.n > Math.max(30, biggest * 0.02) ? i : -1)).filter((i) => i >= 0);
  }
  const keepSet = new Set(keep);
  let x0 = W, y0 = H, x1 = 0, y1 = 0, area = 0;
  for (const i of keep) { const cp = comps[i]; x0 = Math.min(x0, cp.x0); y0 = Math.min(y0, cp.y0); x1 = Math.max(x1, cp.x1); y1 = Math.max(y1, cp.y1); area += cp.n; }
  // a pair of earrings touching each other: split at the thinnest column in the middle, keep the left one
  if (part === 'earring' && x1 - x0 > (y1 - y0) * 1.45) {
    const colN = (x: number) => { let n = 0; for (let y = y0; y <= y1; y++) { const k = y * W + x; if (fg[k] && keepSet.has(lab[k])) n++; } return n; };
    let best = -1, bestN = Infinity;
    for (let x = Math.round(x0 + (x1 - x0) * 0.3); x <= Math.round(x0 + (x1 - x0) * 0.7); x++) { const n = colN(x); if (n < bestN) { bestN = n; best = x; } }
    if (best > 0) {
      for (let y = 0; y < H; y++) for (let x = best; x < W; x++) fg[y * W + x] = 0;
      x1 = best - 1;
      let yy0 = H, yy1 = 0; area = 0;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = y * W + x; if (fg[k] && keepSet.has(lab[k])) { area++; if (y < yy0) yy0 = y; if (y > yy1) yy1 = y; } }
      y0 = yy0; y1 = yy1;
    }
  }
  const touches = [x0 <= 1, y0 <= 1, x1 >= W - 2, y1 >= H - 2].filter(Boolean).length;

  // pendant: trim the chain above the pendant (rows much narrower than the pendant body)
  let top = y0;
  if (part === 'pendant') {
    const width = new Int32Array(H);
    for (let y = y0; y <= y1; y++) { let n = 0; for (let x = x0; x <= x1; x++) { const k = y * W + x; if (fg[k] && keepSet.has(lab[k])) n++; } width[y] = n; } // filled pixels per row: chain rows are thin
    const maxW = Math.max(...width);
    let y = y0; for (let k = y0; k <= y1; k++) if (width[k] === maxW) y = k; // widest row: the pendant body
    while (y > y0 && (width[y] > maxW * 0.25 || width[y - 1] > maxW * 0.25)) y--; // walk up to where only the chain is left
    // keep a little of the bail above the body
    top = Math.max(y0, y - Math.round((y1 - y) * 0.12));
    // re-measure the sideways extent of what is kept
    x0 = W; x1 = 0;
    for (let yy = top; yy <= y1; yy++) for (let x = 0; x < W; x++) { const k = yy * W + x; if (fg[k] && keepSet.has(lab[k])) { if (x < x0) x0 = x; if (x > x1) x1 = x; } }
  }

  // alpha: the kept pieces with a soft 1px edge
  const out = ctx.createImageData(W, H);
  const o = out.data;
  for (let k = 0; k < N; k++) {
    const y = (k / W) | 0;
    if (y < top) continue;
    const inside = fg[k] && keepSet.has(lab[k]);
    if (!inside) continue;
    const x = k % W;
    let nIn = 0;
    for (const q of [x > 0 ? k - 1 : k, x < W - 1 ? k + 1 : k, y > 0 ? k - W : k, y < H - 1 ? k + W : k]) nIn += fg[q] && keepSet.has(lab[q]) ? 1 : 0;
    const a = alreadyClear ? d[k * 4 + 3] : nIn === 4 ? 255 : 150;
    o[k * 4] = d[k * 4]; o[k * 4 + 1] = d[k * 4 + 1]; o[k * 4 + 2] = d[k * 4 + 2]; o[k * 4 + 3] = a;
  }
  const pad = 2;
  const cx0 = Math.max(0, x0 - pad), cy0 = Math.max(0, top - pad), cw = Math.min(W, x1 + pad + 1) - cx0, chh = Math.min(H, y1 + pad + 1) - cy0;
  const cut = document.createElement('canvas');
  cut.width = cw; cut.height = chh;
  const full = document.createElement('canvas'); full.width = W; full.height = H;
  full.getContext('2d')!.putImageData(out, 0, 0);
  cut.getContext('2d')!.drawImage(full, cx0, cy0, cw, chh, 0, 0, cw, chh);

  // where it hangs from: top of the piece (earring hook / pendant bail), centre for studs
  let ax = 0.5;
  { const row = cut.getContext('2d')!.getImageData(0, 0, cw, Math.min(chh, 6)).data; let s = 0, n = 0; for (let k = 0; k < row.length / 4; k++) if (row[k * 4 + 3] > 100) { s += k % cw; n++; } if (n) ax = s / n / cw; }

  const frac = area / N;
  if (!why && (frac < 0.003 || frac > 0.6)) why = 'the piece could not be told apart from the background';
  if (!why && touches >= 2 && !alreadyClear && part === 'earring') why = 'the piece runs off the edge of the photo';
  return { canvas: cut, url: '', w: cw, h: chh, anchor: { x: ax, y: 0 }, quality: why ? 'poor' : 'good', why };
}

const cache = new Map<string, Promise<Cutout>>();

/** Cut-out of a product for the photo try-on, in the chosen metal. */
export function cutoutFor(p: Product, metal: Metal): Promise<Cutout> | null {
  const part: Part | null = p.kind === 'studs' || p.kind === 'drops' ? 'earring' : p.kind === 'pendant' ? 'pendant' : null;
  if (!part) return null;
  const own = p.opts?.tryon;
  const view = metalView(p, metal);
  if (!own && view.kind === 'none') return null;
  // a photo in this very metal, else the owner's cut-out, else the main photos (recoloured if needed)
  let srcs: string[], recol: boolean;
  if (view.kind === 'photos' && metal !== p.metal) { srcs = view.urls; recol = false; }
  else if (own) { srcs = [own]; recol = metal !== p.metal; }
  else { srcs = p.images ?? []; recol = view.kind === 'recolour'; }
  if (!srcs.length) return null;
  if (own && recol && !canRecolour(p.metal)) return null;
  const key = `${p.id}|${srcs.join(',')}|${metal}|${part}`;
  let pr = cache.get(key);
  if (!pr) {
    pr = (async () => {
      let last: Cutout | null = null;
      // try the photos in turn and use the first one that separates cleanly
      for (const src of srcs.slice(0, 4)) {
        try {
          const img = await loadImage(src, 1200);
          const { c, ctx } = toCanvas(img, 900);
          if (recol) { const data = ctx.getImageData(0, 0, c.width, c.height); recolourData(data, p.metal, metal); ctx.putImageData(data, 0, 0); }
          // a PNG with transparent pixels is already cut out
          const a = ctx.getImageData(0, 0, c.width, c.height).data;
          let clear = 0; for (let k = 3; k < a.length; k += 4 * 7) if (a[k] < 20) clear++;
          const already = clear > a.length / (4 * 7) * 0.05;
          const r = cutCanvas(c, part, already);
          const blob = await new Promise<Blob | null>((res) => r.canvas.toBlob(res, 'image/png'));
          if (!blob) continue;
          last = { url: URL.createObjectURL(blob), w: r.w, h: r.h, anchor: r.anchor, quality: r.quality, why: r.why };
          if (last.quality === 'good') return last;
        } catch { /* try the next photo */ }
      }
      if (!last) throw new Error('Could not cut out the photo');
      return last;
    })();
    pr.catch(() => cache.delete(key));
    cache.set(key, pr);
  }
  return pr;
}

/** Rough real size of the piece (mm) for placing the photo on the body. */
export function pieceSizeMM(p: Product, aspect: number): { w: number; h: number } {
  const text = `${p.name} ${p.description}`.toLowerCase();
  let h: number;
  if (p.kind === 'studs') {
    const w = p.opts?.halo || p.opts?.flower || /cluster|halo/.test(text) ? 10 : /tear|drop/.test(text) ? 0 : 7;
    if (w) return { w, h: w / aspect };
    h = 20; // teardrop / sculpted studs
  } else if (p.kind === 'drops') {
    h = p.opts?.hoop || /hoop|bali/.test(text) ? 26 : /chandelier|statement/.test(text) || p.stoneCount > 40 ? 55 : 34;
  } else {
    h = p.opts?.halo ? 14 : /bar/.test(text) ? 18 : 16; // pendant body with bail
  }
  return { w: h * aspect, h };
}
