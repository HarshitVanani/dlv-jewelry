// Product catalogue and pricing for the DLV storefront.
// Prices are NOT stored — they are calculated from today's gold rate, so when the
// admin panel updates the rate, every price on the site updates at once.
// All rates, weights and stone values below are SAMPLE data for the concept.

export type Metal = 'yellow' | 'rose' | 'white';
export type Shape = 'round' | 'oval' | 'pear' | 'emerald' | 'princess' | 'radiant';
export type Kind = 'ring' | 'studs' | 'drops' | 'pendant' | 'bracelet';
export type Stone = 'diamond' | 'emerald' | 'sapphire' | 'ruby';
export type CategoryId = 'rings' | 'earrings' | 'pendants' | 'bracelets';

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  kind: Kind;
  shape: Shape;
  metal: Metal;
  karat: 14 | 18 | 22;
  goldWeight: number; // grams
  stoneCarat: number; // total lab-grown diamond weight
  stoneCount: number;
  stoneValue: number; // ₹, value of all stones
  makingPerGram: number; // ₹ per gram of gold
  opts?: {
    halo?: boolean;
    pave?: boolean;
    sides?: boolean;
    flower?: boolean;
    accent?: Stone; // coloured accent stones
    stoneScale?: number; // centre stone size multiplier (custom builder)
    centre?: Stone; // coloured centre stone
    hoop?: boolean; // earrings: a gold hoop
    /** Photos of this piece in the other metal colours (owner's uploads). */
    metalPhotos?: Partial<Record<Metal, string[]>>;
    /** Optional cut-out picture (transparent PNG) used by the photo try-on. */
    tryon?: string;
  };
  tag?: 'New' | 'Bestseller';
  description: string;
  /** Owner's photos (uploaded in the admin panel). The first one is the main photo. */
  images?: string[];
  /** True for the built-in samples that have a studio render in /public/renders. */
  render?: boolean;
  /** Pieces in stock (null/undefined = not tracked). */
  stock?: number | null;
}

/** Sample 24KT rate (₹/g): Ahmedabad market rate on 13 Dec 2026. Live rates replace it (see lib/rates.ts). */
export const GOLD_RATE_24K = 12943;
/** Sample silver rate (₹/g), mid-December 2026. */
export const SILVER_RATE = 170;

// The live rate, once /api/rates has answered (set from lib/rates.ts).
let liveGold24: number | null = null;
export function setLiveGold24(n: number | null) { liveGold24 = n; }
/** The 24KT rate prices are worked out from right now. */
export const goldRate24 = () => liveGold24 ?? GOLD_RATE_24K;
export const GST_RATE = 0.03; // GST on jewellery in India

export const METAL_LABEL: Record<Metal, string> = {
  yellow: 'Yellow gold',
  rose: 'Rose gold',
  white: 'White gold',
};

export function priceOf(p: Product, rate24k = goldRate24()): number {
  const goldValue = p.goldWeight * rate24k * (p.karat / 24);
  const making = p.goldWeight * p.makingPerGram;
  const beforeTax = goldValue + making + p.stoneValue;
  return Math.round((beforeTax * (1 + GST_RATE)) / 10) * 10;
}

/** Every part of the price, so customers can see exactly what they pay for. */
export function priceBreakdown(p: Product, rate24k = goldRate24()) {
  const ratePerGram = Math.round(rate24k * (p.karat / 24));
  const gold = Math.round(p.goldWeight * ratePerGram);
  const making = Math.round(p.goldWeight * p.makingPerGram);
  const stones = Math.round(p.stoneValue);
  const subtotal = gold + making + stones;
  const total = priceOf(p, rate24k);
  return { ratePerGram, rate24k, karat: p.karat, weight: p.goldWeight, gold, making, makingPerGram: p.makingPerGram, stones, stoneCarat: p.stoneCarat, stoneCount: p.stoneCount, gst: total - subtotal, gstRate: GST_RATE, total };
}

export const formatINR = (n: number) => '₹' + n.toLocaleString('en-IN');

/** Main picture of a product: the owner's photo, else the studio render, else a neutral placeholder. */
export const renderSrc = (p: Product) => p.images?.[0] ?? (p.render !== false && SAMPLE_IDS.has(p.id) ? `/renders/${p.id}.webp` : '/renders/placeholder.svg');

export const CATEGORIES: { id: CategoryId; name: string; line: string }[] = [
  { id: 'rings', name: 'Rings', line: 'Solitaires, halos and bands' },
  { id: 'earrings', name: 'Earrings', line: 'Studs and drops' },
  { id: 'pendants', name: 'Pendants', line: 'For every neckline' },
  { id: 'bracelets', name: 'Bracelets', line: 'Tennis lines' },
];

/** Built-in sample products. The live shop reads its products from the database (seeded with these). */
export const PRODUCTS: Product[] = [
  // Rings
  { id: 'rg-halo-round', name: 'Majestic Halo Ring', category: 'rings', kind: 'ring', shape: 'round', metal: 'rose', karat: 14, goldWeight: 2.6, stoneCarat: 1.42, stoneCount: 17, stoneValue: 42000, makingPerGram: 1400, opts: { halo: true }, tag: 'Bestseller', description: 'A round brilliant lab-grown diamond circled by a halo of sixteen smaller stones.' },
  { id: 'rg-solitaire-round', name: 'Classic Round Solitaire', category: 'rings', kind: 'ring', shape: 'round', metal: 'yellow', karat: 14, goldWeight: 2.2, stoneCarat: 1.0, stoneCount: 1, stoneValue: 31000, makingPerGram: 1300, description: 'One carat, four claws, nothing in the way of the light.' },
  { id: 'rg-oval-pave', name: 'Oval Pavé Solitaire', category: 'rings', kind: 'ring', shape: 'oval', metal: 'white', karat: 18, goldWeight: 2.8, stoneCarat: 1.36, stoneCount: 21, stoneValue: 44000, makingPerGram: 1500, opts: { pave: true }, tag: 'New', description: 'An elongated oval on a band set with twenty tiny diamonds.' },
  { id: 'rg-emerald-trilogy', name: 'Emerald-cut Trilogy', category: 'rings', kind: 'ring', shape: 'emerald', metal: 'yellow', karat: 14, goldWeight: 3.1, stoneCarat: 1.9, stoneCount: 3, stoneValue: 56000, makingPerGram: 1450, opts: { sides: true }, description: 'A step-cut centre stone flanked by two round brilliants.' },
  { id: 'rg-pear-solitaire', name: 'Pear Promise Ring', category: 'rings', kind: 'ring', shape: 'pear', metal: 'rose', karat: 14, goldWeight: 2.3, stoneCarat: 1.05, stoneCount: 1, stoneValue: 33500, makingPerGram: 1350, description: 'A soft teardrop set point-down along the finger.' },
  // Earrings
  { id: 'er-studs-round', name: 'Everyday Solitaire Studs', category: 'earrings', kind: 'studs', shape: 'round', metal: 'yellow', karat: 14, goldWeight: 1.6, stoneCarat: 1.0, stoneCount: 2, stoneValue: 30000, makingPerGram: 1300, tag: 'Bestseller', description: 'Two half-carat brilliants in low four-claw baskets.' },
  { id: 'er-studs-princess', name: 'Princess-cut Studs', category: 'earrings', kind: 'studs', shape: 'princess', metal: 'white', karat: 18, goldWeight: 1.8, stoneCarat: 1.2, stoneCount: 2, stoneValue: 35000, makingPerGram: 1400, description: 'Square brilliants with crisp corners and four claws.' },
  { id: 'er-drops-pear', name: 'Pear Drop Earrings', category: 'earrings', kind: 'drops', shape: 'pear', metal: 'rose', karat: 14, goldWeight: 2.4, stoneCarat: 1.3, stoneCount: 4, stoneValue: 39000, makingPerGram: 1500, tag: 'New', description: 'A small round stone above a swinging pear drop.' },
  { id: 'er-drops-emerald', name: 'Step-cut Drops', category: 'earrings', kind: 'drops', shape: 'emerald', metal: 'yellow', karat: 14, goldWeight: 2.6, stoneCarat: 1.5, stoneCount: 4, stoneValue: 43000, makingPerGram: 1500, description: 'Emerald-cut diamonds that catch light in long flashes.' },
  // Pendants
  { id: 'pd-pear-solitaire', name: 'Teardrop Solitaire Pendant', category: 'pendants', kind: 'pendant', shape: 'pear', metal: 'yellow', karat: 14, goldWeight: 2.9, stoneCarat: 1.0, stoneCount: 1, stoneValue: 30500, makingPerGram: 1200, tag: 'Bestseller', description: 'A pear-shaped diamond on a fine 14KT chain.' },
  { id: 'pd-halo-round', name: 'Halo Moon Pendant', category: 'pendants', kind: 'pendant', shape: 'round', metal: 'white', karat: 18, goldWeight: 3.2, stoneCarat: 1.25, stoneCount: 17, stoneValue: 38000, makingPerGram: 1300, opts: { halo: true }, description: 'A round brilliant inside a ring of small diamonds.' },
  { id: 'pd-flower', name: 'Diamond Blossom Pendant', category: 'pendants', kind: 'pendant', shape: 'round', metal: 'rose', karat: 14, goldWeight: 3.0, stoneCarat: 1.1, stoneCount: 7, stoneValue: 34000, makingPerGram: 1350, opts: { flower: true }, tag: 'New', description: 'Six petals of diamonds around one at the centre.' },
  { id: 'pd-emerald-green', name: 'Emerald Muse Pendant', category: 'pendants', kind: 'pendant', shape: 'emerald', metal: 'yellow', karat: 14, goldWeight: 2.8, stoneCarat: 1.2, stoneCount: 1, stoneValue: 26000, makingPerGram: 1300, opts: { centre: 'emerald' }, description: 'A step-cut green stone in a four-claw setting.' },
  // Bracelets
  { id: 'br-tennis-classic', name: 'Classic Tennis Bracelet', category: 'bracelets', kind: 'bracelet', shape: 'round', metal: 'white', karat: 14, goldWeight: 9.5, stoneCarat: 5.2, stoneCount: 26, stoneValue: 98000, makingPerGram: 1100, tag: 'Bestseller', description: 'Twenty-six matched brilliants that move with your wrist.' },
  { id: 'br-tennis-rose', name: 'Rose Line Bracelet', category: 'bracelets', kind: 'bracelet', shape: 'round', metal: 'rose', karat: 14, goldWeight: 8.8, stoneCarat: 3.9, stoneCount: 26, stoneValue: 76000, makingPerGram: 1100, description: 'A slimmer tennis line in warm rose gold.' },
  { id: 'br-tennis-sapphire', name: 'Sapphire Accent Tennis', category: 'bracelets', kind: 'bracelet', shape: 'round', metal: 'yellow', karat: 14, goldWeight: 9.2, stoneCarat: 4.6, stoneCount: 26, stoneValue: 88000, makingPerGram: 1150, opts: { accent: 'sapphire' }, tag: 'New', description: 'Diamonds with a blue sapphire at every third link.' },
];

const SAMPLE_IDS = new Set(PRODUCTS.map((p) => p.id));

/** A built-in sample by id (used for 3D scenes that always need a model, and dev tools). */
export const sampleById = (id: string) => PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];

export const HERO_PICKS = ['rg-halo-round', 'rg-oval-pave', 'rg-emerald-trilogy'];
