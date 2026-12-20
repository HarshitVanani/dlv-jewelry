import { describe, expect, it } from 'vitest';
import { recolourData } from '@/lib/photo/recolour';

const px = (r: number, g: number, b: number) => ({ data: new Uint8ClampedArray([r, g, b, 255]), width: 1, height: 1 }) as unknown as ImageData;

describe('metal colour preview', () => {
  it('turns yellow gold rose (redder, less green)', () => {
    const p = px(212, 168, 75);
    recolourData(p, 'yellow', 'rose');
    expect(p.data[0]).toBeGreaterThan(p.data[1] + 40);
  });

  it('turns yellow gold white (nearly grey)', () => {
    const p = px(212, 168, 75);
    recolourData(p, 'yellow', 'white');
    expect(Math.max(p.data[0], p.data[1], p.data[2]) - Math.min(p.data[0], p.data[1], p.data[2])).toBeLessThan(25);
  });

  it('leaves diamonds and grey backgrounds alone', () => {
    const p = px(230, 232, 235);
    recolourData(p, 'yellow', 'rose');
    expect([...p.data]).toEqual([230, 232, 235, 255]);
  });

  it('leaves red cloth alone', () => {
    const p = px(200, 30, 30);
    recolourData(p, 'yellow', 'white');
    expect([...p.data]).toEqual([200, 30, 30, 255]);
  });
});
