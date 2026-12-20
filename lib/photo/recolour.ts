'use client';

import type { Metal, Product } from '@/lib/catalog';
import { loadImage, toCanvas } from './pixels';

/**
 * Digital metal-colour preview of a product photo.
 *
 * Gold (yellow or rose) is easy to find in a photo: it is the only clearly warm,
 * saturated colour. Those pixels get the hue and saturation of the chosen metal,
 * keeping their own brightness so reflections and shadows stay real. Diamonds and
 * neutral backgrounds are left alone. A white-gold photo has no colour to follow
 * (the metal looks like the diamonds and the background), so it is not recoloured:
 * the owner uploads a photo in that metal instead.
 */

const TARGET: Record<Metal, { hue: number; sat: number; lift: number }> = {
  yellow: { hue: 43, sat: 1.0, lift: 0 },
  rose: { hue: 17, sat: 0.72, lift: 0.02 },
  white: { hue: 40, sat: 0.05, lift: 0.06 },
};

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };


/** Recolour the gold in a block of pixels, in place (alpha is kept). */
export function recolourData(data: ImageData, from: Metal, to: Metal) {
  if (from === to) return;
  const d = data.data;
  const T = TARGET[to];
  // rose gold starts less saturated than yellow: even it out before applying the target
  const srcBoost = from === 'rose' ? 1.3 : 1;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn;
    if (dl < 0.04 || mx < 0.08) continue;
    let h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4;
    h *= 60; if (h < 0) h += 360;
    const s = dl / mx;
    // how "gold" is this pixel: warm hue, some saturation, not near-black
    const w = smooth(6, 14, h) * (1 - smooth(56, 66, h)) * smooth(0.16, 0.34, s) * smooth(0.1, 0.26, mx);
    if (w <= 0.001) continue;
    const ns = Math.min(1, s * srcBoost * T.sat);
    const nv = Math.min(1, mx * (1 + T.lift) + T.lift * 0.3);
    // HSV -> RGB
    const hh = T.hue / 60, C = nv * ns, X = C * (1 - Math.abs((hh % 2) - 1)), m = nv - C;
    let nr = 0, ng = 0, nb = 0;
    if (hh < 1) { nr = C; ng = X; } else if (hh < 2) { nr = X; ng = C; } else { ng = C; nb = X; }
    d[i] = Math.round(255 * ((1 - w) * r + w * (nr + m)));
    d[i + 1] = Math.round(255 * ((1 - w) * g + w * (ng + m)));
    d[i + 2] = Math.round(255 * ((1 - w) * b + w * (nb + m)));
  }
}

export const canRecolour = (from: Metal) => from !== 'white';

const done = new Map<string, Promise<string>>();

/** Returns an object URL of the photo shown in `to` metal (cached). */
export function recolour(url: string, from: Metal, to: Metal): Promise<string> {
  const key = `${url}|${from}|${to}`;
  let p = done.get(key);
  if (!p) {
    p = (async () => {
      const img = await loadImage(url, 1200);
      const { c, ctx } = toCanvas(img, 1200);
      const data = ctx.getImageData(0, 0, c.width, c.height);
      recolourData(data, from, to);
      ctx.putImageData(data, 0, 0);
      const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/jpeg', 0.9));
      if (!blob) throw new Error('Could not make the colour preview');
      return URL.createObjectURL(blob);
    })();
    p.catch(() => done.delete(key));
    done.set(key, p);
  }
  return p;
}

export type MetalView =
  | { kind: 'photos'; urls: string[] } // real photos (owner's)
  | { kind: 'recolour'; urls: string[] } // the main photos, recoloured on screen
  | { kind: 'none' }; // white-gold photo and no photo in this metal

/** What to show for a product photo in a given metal. */
export function metalView(p: Product, m: Metal): MetalView {
  const photos = p.images ?? [];
  if (!photos.length) return { kind: 'none' };
  if (m === p.metal) return { kind: 'photos', urls: photos };
  const own = p.opts?.metalPhotos?.[m];
  if (own?.length) return { kind: 'photos', urls: own };
  if (canRecolour(p.metal)) return { kind: 'recolour', urls: photos };
  return { kind: 'none' };
}
