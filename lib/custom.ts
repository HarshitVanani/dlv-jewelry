import { priceOf, type Metal, type Product, type Shape } from '@/lib/catalog';

/**
 * Custom ring builder: turns the customer's choices into a Product, so the same
 * 3D engine draws it and the same gold-rate formula prices it.
 * All per-carat values here are SAMPLE figures — the admin panel will own them.
 */

export type BandStyle = 'solitaire' | 'pave' | 'halo' | 'trilogy';
export type Clarity = 'VVS1' | 'VVS2' | 'VS1' | 'VS2';

export interface CustomSpec {
  shape: Shape;
  carat: number;
  clarity: Clarity;
  band: BandStyle;
  metal: Metal;
  karat: 14 | 18;
  size: string;
  engraving?: string;
}

export const DEFAULT_SPEC: CustomSpec = { shape: 'round', carat: 1.5, clarity: 'VVS1', band: 'solitaire', metal: 'yellow', karat: 18, size: '12' };

export const SHAPES: { id: Shape; name: string; note: string }[] = [
  { id: 'round', name: 'Round brilliant', note: 'The most sparkle' },
  { id: 'princess', name: 'Princess', note: 'Square, crisp corners' },
  { id: 'oval', name: 'Oval', note: 'Elongates the finger' },
  { id: 'radiant', name: 'Radiant', note: 'Rectangle with brilliance' },
  { id: 'emerald', name: 'Emerald', note: 'Long, calm step cuts' },
  { id: 'pear', name: 'Pear', note: 'A soft teardrop' },
];

export const CLARITIES: { id: Clarity; note: string; perCarat: number }[] = [
  { id: 'VVS1', note: 'Very, very slightly included', perCarat: 34000 },
  { id: 'VVS2', note: 'Inclusions hard to see at 10×', perCarat: 31000 },
  { id: 'VS1', note: 'Eye-clean, minor at 10×', perCarat: 28000 },
  { id: 'VS2', note: 'Eye-clean, best value', perCarat: 25000 },
];

export const BANDS: { id: BandStyle; name: string; note: string; gold: number; extra: number; stones: number; ct: number }[] = [
  { id: 'solitaire', name: 'Classic solitaire', note: 'Just the centre stone', gold: 2.3, extra: 0, stones: 0, ct: 0 },
  { id: 'pave', name: 'Pavé band', note: '18 tiny diamonds along the band', gold: 2.6, extra: 7000, stones: 18, ct: 0.18 },
  { id: 'halo', name: 'Halo', note: '16 diamonds around the centre', gold: 2.8, extra: 9500, stones: 16, ct: 0.32 },
  { id: 'trilogy', name: 'Trilogy', note: 'Two side stones', gold: 3.0, extra: 0, stones: 2, ct: 0.5 },
];

export const CARAT_MIN = 0.5;
export const CARAT_MAX = 5;

export function specToProduct(s: CustomSpec): Product {
  const clarity = CLARITIES.find((c) => c.id === s.clarity)!;
  const band = BANDS.find((b) => b.id === s.band)!;
  // larger stones cost more per carat
  const centre = clarity.perCarat * Math.pow(s.carat, 1.15);
  const sides = band.id === 'trilogy' ? clarity.perCarat * 0.8 * band.ct : band.extra;
  const goldWeight = band.gold + Math.max(0, s.carat - 1) * 0.25; // bigger heads need more gold
  return {
    id: `custom-${s.shape}-${s.band}`,
    name: 'Your custom ring',
    category: 'rings',
    kind: 'ring',
    shape: s.shape,
    metal: s.metal,
    karat: s.karat,
    goldWeight: Math.round(goldWeight * 100) / 100,
    stoneCarat: Math.round((s.carat + band.ct) * 100) / 100,
    stoneCount: 1 + band.stones,
    stoneValue: Math.round(centre + sides),
    makingPerGram: 1450,
    opts: {
      halo: s.band === 'halo',
      pave: s.band === 'pave',
      sides: s.band === 'trilogy',
      // visual size follows real stone volume (cube root of carat), kept within the setting
      stoneScale: Math.min(1.55, Math.cbrt(s.carat / 1.0)),
    },
    description: 'Made to order in Surat.',
  };
}

export const customPrice = (s: CustomSpec) => priceOf(specToProduct(s));

/** Max characters for the free engraving inside the band. */
export const ENGRAVING_MAX = 18;

/** Pack a design into a short link-safe string, so it can be shared and reopened. */
export function encodeSpec(s: CustomSpec): string {
  const parts = [s.shape, s.carat.toFixed(2), s.clarity, s.band, s.metal, s.karat, s.size, s.engraving ?? ''];
  return parts.map((x) => encodeURIComponent(String(x))).join('~');
}

export function decodeSpec(code: string | null): CustomSpec | null {
  if (!code) return null;
  try {
    const [shape, carat, clarity, band, metal, karat, size, engraving] = code.split('~').map(decodeURIComponent);
    const spec: CustomSpec = {
      shape: SHAPES.some((x) => x.id === shape) ? (shape as Shape) : DEFAULT_SPEC.shape,
      carat: Math.min(CARAT_MAX, Math.max(CARAT_MIN, parseFloat(carat) || DEFAULT_SPEC.carat)),
      clarity: CLARITIES.some((x) => x.id === clarity) ? (clarity as Clarity) : DEFAULT_SPEC.clarity,
      band: BANDS.some((x) => x.id === band) ? (band as BandStyle) : DEFAULT_SPEC.band,
      metal: ['yellow', 'rose', 'white'].includes(metal) ? (metal as Metal) : DEFAULT_SPEC.metal,
      karat: karat === '14' ? 14 : 18,
      size: /^\d{1,2}$/.test(size) ? size : DEFAULT_SPEC.size,
      engraving: (engraving ?? '').slice(0, ENGRAVING_MAX),
    };
    return spec;
  } catch {
    return null;
  }
}
