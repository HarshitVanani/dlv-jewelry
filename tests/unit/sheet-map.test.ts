import { describe, expect, it } from 'vitest';
import { autoMap, mapRow, matchPhotos, photoMetal } from '@/lib/admin/sheet-map';

describe('matching spreadsheet columns', () => {
  it('maps a jeweller’s own column names', () => {
    const m = autoMap(['Design No', 'Item', 'Net Wt', 'Dia Ct', 'Dia Rate/Ct', 'MC/gm'], []);
    expect(m['Design No']).toBe('id');
    expect(m['Net Wt']).toBe('goldWeight');
    expect(m['Dia Ct']).toBe('stoneCarat');
    expect(m['Dia Rate/Ct']).toBe('stoneRate');
    expect(m['MC/gm']).toBe('makingPerGram');
  });

  it('a "Carat" column with 18/22 values is purity, not diamond weight', () => {
    const m = autoMap(['Code', 'Carat'], [{ Code: 'A', Carat: '18' }, { Code: 'B', Carat: '22' }]);
    expect(m.Carat).toBe('karat');
  });

  it('works out net weight and diamond value, and explains how', () => {
    const map = { Code: 'id', Gross: 'grossWeight', Ct: 'stoneCarat', Rate: 'stoneRate' } as const;
    const r = mapRow({ Code: 'R-1', Gross: '3.4', Ct: '0.5', Rate: '38000' }, map);
    expect(r.raw.goldWeight).toBe('3.3');
    expect(r.raw.stoneValue).toBe('19000');
    expect(r.notes.length).toBe(2);
  });

  it('keeps photo web addresses from a backup apart from file names', () => {
    const r = mapRow({ Code: 'R-1', Photos: 'R-1.jpg, https://x.public.blob.vercel-storage.com/a.jpg' }, { Code: 'id', Photos: 'photos' });
    expect(r.photoNames).toEqual(['R-1.jpg']);
    expect(r.photoUrls).toEqual(['https://x.public.blob.vercel-storage.com/a.jpg']);
  });
});

describe('matching photos to products', () => {
  const files = ['RG-10.jpg', 'RG-101.jpg', 'RG-101-2.jpg', 'RG-101-rose.jpg', 'RG-1010.jpg'].map((name) => ({ name }));
  const names = (code: string, listed: string[] = []) => matchPhotos(code, listed, files).map((i) => files[i].name);

  it('never gives RG-10 the photos of RG-101', () => {
    expect(names('RG-10')).toEqual(['RG-10.jpg']);
  });

  it('main photo first, then numbered, then other metals', () => {
    expect(names('RG-101')).toEqual(['RG-101.jpg', 'RG-101-2.jpg', 'RG-101-rose.jpg']);
  });

  it('metal photos are found even when the Photos column lists other files', () => {
    expect(names('RG-101', ['RG-101.jpg'])).toEqual(['RG-101.jpg', 'RG-101-rose.jpg']);
  });

  it('reads the metal from the file name', () => {
    expect(photoMetal('-rose-2')).toBe('rose');
    expect(photoMetal('_WG')).toBe('white');
    expect(photoMetal('-front')).toBeNull();
  });
});
