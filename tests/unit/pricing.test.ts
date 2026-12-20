import { describe, expect, it } from 'vitest';
import { priceBreakdown, priceOf, PRODUCTS, type Product } from '@/lib/catalog';

const ring: Product = {
  id: 'T-1', name: 'Test ring', category: 'rings', kind: 'ring', shape: 'round', metal: 'yellow', karat: 18,
  goldWeight: 3.3, stoneCarat: 0.5, stoneCount: 12, stoneValue: 19000, makingPerGram: 1200, description: '',
};

describe('pricing from the gold rate', () => {
  it('works out gold + making + diamonds + 3% GST, rounded to ₹10', () => {
    // 3.3 g × 12,943 × 18/24 = 32,033.9; making 3,960; diamonds 19,000; × 1.03 = 56,643.7
    expect(priceOf(ring, 12943)).toBe(56640);
  });

  it('follows the gold rate', () => {
    expect(priceOf(ring, 14000)).toBeGreaterThan(priceOf(ring, 12943));
  });

  it('breakdown parts add up to the total', () => {
    const b = priceBreakdown(ring, 12943);
    expect(b.gold + b.making + b.stones + b.gst).toBe(b.total);
    expect(b.ratePerGram).toBe(Math.round(12943 * 0.75));
  });

  it('every built-in sample has a positive price', () => {
    for (const p of PRODUCTS) expect(priceOf(p, 12943)).toBeGreaterThan(0);
  });
});
