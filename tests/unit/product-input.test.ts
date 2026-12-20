import { describe, expect, it } from 'vitest';
import { checkProduct, cleanId, num, parseKarat, parseKind, parseMetal, parseShape } from '@/lib/admin/product-input';

describe('reading spreadsheet values', () => {
  it('reads numbers written the Indian way', () => {
    expect(num('₹1,40,000')).toBe(140000);
    expect(num('3,20')).toBe(3.2); // decimal comma
    expect(num('2.6 g')).toBe(2.6);
    expect(Number.isNaN(num('abc'))).toBe(true);
  });

  it('understands purity in any common form', () => {
    expect(parseKarat('18KT')).toBe(18);
    expect(parseKarat('750')).toBe(18);
    expect(parseKarat('916')).toBe(22);
    expect(parseKarat('21K')).toBeNull();
  });

  it('understands metal colours', () => {
    expect(parseMetal('RG')).toBe('rose');
    expect(parseMetal('White Gold')).toBe('white');
  });

  it('tells earrings from rings ("earring" contains "ring")', () => {
    expect(parseKind('Diamond Earrings')?.kind).toBe('drops');
    expect(parseKind('Stud earrings')?.kind).toBe('studs');
    expect(parseKind('Engagement ring')?.kind).toBe('ring');
    expect(parseKind('Bangle')?.kind).toBe('bracelet');
    expect(parseKind('Mangalsutra')?.kind).toBe('pendant');
  });

  it('maps shapes', () => {
    expect(parseShape('Cushion')).toBe('radiant');
    expect(parseShape('teardrop')).toBe('pear');
  });

  it('cleans product codes', () => {
    expect(cleanId(' rg 101 ')).toBe('RG-101');
  });
});

describe('checking a product', () => {
  const base = { id: 'RG-1', name: 'Oval Halo Ring', kind: 'Ring', metal: 'Rose gold', karat: '14KT', goldWeight: '2.8', stoneCarat: '1.1', stoneCount: '25', stoneValue: '36000', makingPerGram: '1400', description: 'Oval centre on a pavé band' };

  it('accepts a complete row and guesses the 3D style from the name', () => {
    const r = checkProduct(base);
    expect(r.errors).toEqual([]);
    expect(r.product?.opts?.halo).toBe(true);
    expect(r.product?.opts?.pave).toBe(true);
  });

  it('rejects a wrong weight with a clear message', () => {
    const r = checkProduct({ ...base, goldWeight: 'abc' });
    expect(r.product).toBeUndefined();
    expect(r.errors.join()).toMatch(/Gold weight/);
  });

  it('marks hoops so the 3D view draws a hoop', () => {
    const r = checkProduct({ ...base, name: 'Twisted Gold Hoops', kind: 'Hoop earrings', stoneCarat: '', stoneCount: '', stoneValue: '' });
    expect(r.product?.kind).toBe('drops');
    expect(r.product?.opts?.hoop).toBe(true);
  });

  it('import update: blank cells keep the current values', () => {
    const first = checkProduct(base).product!;
    const r = checkProduct({ id: 'RG-1', stock: '4' }, first, { keepBlanks: true });
    expect(r.product?.goldWeight).toBe(2.8);
    expect(r.product?.stock).toBe(4);
  });
});
