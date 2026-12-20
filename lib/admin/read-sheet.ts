'use client';

import { autoMap, FIELDS } from './sheet-map';

/**
 * Reads an Excel (.xlsx) or CSV file in the browser: finds the header row
 * (even under a title or logo), skips blank and "Total" rows, and picks up
 * photos pasted inside the sheet, linked to their row.
 */
export interface Sheet {
  sheetName: string;
  headers: string[];
  rows: Record<string, string>[];
  rowPhotos: Map<number, File[]>; // row index → photos pasted in that row
}

function cellText(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'object') {
    const o = v as { text?: string; result?: unknown; richText?: { text: string }[]; hyperlink?: string };
    if (o.richText) return o.richText.map((r) => r.text).join('');
    if (o.result !== undefined) return cellText(o.result);
    if (o.text !== undefined) return String(o.text);
    if (v instanceof Date) return v.toISOString().slice(0, 10);
  }
  return String(v);
}

/** The row (among the first 15) whose cells look most like known column names. */
function findHeader(grid: string[][]): number {
  let best = 0, bestScore = -1;
  const known = new Set(FIELDS.flatMap((f) => f.syn));
  grid.slice(0, 15).forEach((r, i) => {
    const cells = r.filter((c) => c.trim());
    const hits = cells.filter((c) => known.has(c.toLowerCase().replace(/[^a-z0-9]/g, ''))).length;
    const score = hits * 3 + (cells.length >= 3 ? 1 : 0) + (cells.every((c) => isNaN(Number(c))) ? 1 : 0);
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}

function toSheet(grid: string[][], sheetName: string, photosByGridRow = new Map<number, File[]>()): Sheet {
  const h = findHeader(grid);
  const seen = new Map<string, number>();
  const headers = (grid[h] ?? []).map((c, i) => {
    let name = c.trim() || `Column ${i + 1}`;
    const n = seen.get(name) ?? 0;
    seen.set(name, n + 1);
    if (n) name = `${name} (${n + 1})`;
    return name;
  });
  const rows: Record<string, string>[] = [];
  const rowPhotos = new Map<number, File[]>();
  for (let r = h + 1; r < grid.length; r++) {
    const cells = grid[r] ?? [];
    const filled = cells.filter((c) => c.trim()).length;
    const pics = photosByGridRow.get(r);
    if (!filled && !pics) continue;
    if (/^(total|grand total|sub ?total)\b/i.test((cells.find((c) => c.trim()) ?? '').trim())) continue;
    const obj: Record<string, string> = {};
    headers.forEach((hd, i) => { obj[hd] = (cells[i] ?? '').trim(); });
    if (pics) rowPhotos.set(rows.length, pics);
    rows.push(obj);
  }
  return { sheetName, headers, rows, rowPhotos };
}

function parseCSV(text: string): string[][] {
  const first = text.split(/\r?\n/, 1)[0] ?? '';
  const sep = [',', ';', '\t'].map((s) => [s, first.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const out: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); out.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out;
}

export async function readSpreadsheet(file: File): Promise<Sheet> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv') || name.endsWith('.txt') || file.type === 'text/csv') {
    return toSheet(parseCSV((await file.text()).replace(/^\uFEFF/, '')), file.name);
  }
  if (name.endsWith('.xls')) throw new Error('Old .xls files can’t be read. In Excel choose File → Save As → Excel Workbook (.xlsx), or CSV.');
  if (!name.endsWith('.xlsx') && !name.endsWith('.xlsm')) throw new Error('Please choose an Excel (.xlsx) or CSV file.');

  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(await file.arrayBuffer());
  } catch {
    throw new Error('This Excel file could not be opened. Try saving it again as .xlsx, or as CSV.');
  }
  // the sheet whose header row looks most like a product list (a "credits" or
  // "notes" sheet next to it must not win just because it is longer)
  type WS = (typeof wb.worksheets)[number];
  const gridOf = (w: WS) => {
    const g: string[][] = [];
    w.eachRow({ includeEmpty: true }, (row, r) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, c) => { cells[c - 1] = cellText(cell.value); });
      g[r - 1] = Array.from(cells, (c) => c ?? '');
    });
    return g;
  };
  const known = new Set(FIELDS.flatMap((f) => f.syn));
  const hitsOf = (g: string[][]) => Math.max(0, ...g.slice(0, 15).map((r) => r.filter((c) => known.has(c.toLowerCase().replace(/[^a-z0-9]/g, ''))).length));
  const ranked = wb.worksheets.filter((w) => w.state !== 'hidden' && w.actualRowCount > 0)
    .map((w) => { const g = gridOf(w); return { w, g, hits: hitsOf(g) }; })
    .sort((a, b) => b.hits - a.hits || b.w.actualRowCount - a.w.actualRowCount);
  if (!ranked.length) throw new Error('The file has no sheets.');
  const ws = ranked[0].w;
  const grid = ranked[0].g;
  for (let i = 0; i < grid.length; i++) grid[i] = grid[i] ?? [];

  // photos pasted into the sheet, by the row their top-left corner sits in
  const photos = new Map<number, File[]>();
  const media = (wb.model as unknown as { media?: { index?: number; buffer?: ArrayBuffer | Uint8Array; extension?: string; name?: string }[] }).media ?? [];
  for (const img of ws.getImages()) {
    const m = media.find((x, k) => (x.index ?? k) === Number(img.imageId)) ?? media[Number(img.imageId)];
    if (!m?.buffer) continue;
    const r = Math.floor(img.range.tl.nativeRow ?? (img.range.tl as unknown as { row: number }).row);
    const ext = (m.extension ?? 'png').replace('jpeg', 'jpg');
    const bytes = m.buffer instanceof Uint8Array ? m.buffer : new Uint8Array(m.buffer);
    const f = new File([bytes.slice()], `sheet-row${r + 1}-${(photos.get(r)?.length ?? 0) + 1}.${ext}`, { type: ext === 'jpg' ? 'image/jpeg' : `image/${ext}` });
    photos.set(r, [...(photos.get(r) ?? []), f]);
  }
  return toSheet(grid, ws.name, photos);
}

/** Pull photos out of a ZIP file (folders are fine). */
export async function photosFromZip(zip: File): Promise<File[]> {
  const { unzipSync } = await import('fflate');
  const files = unzipSync(new Uint8Array(await zip.arrayBuffer()), { filter: (f) => /\.(jpe?g|png|webp|avif)$/i.test(f.name) && !/(^|\/)(__MACOSX|\.)/.test(f.name) });
  return Object.entries(files).map(([path, data]) => {
    const name = path.split('/').pop()!;
    const ext = name.split('.').pop()!.toLowerCase();
    return new File([data.slice()], name, { type: ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : ext === 'avif' ? 'image/avif' : 'image/jpeg' });
  });
}

export { autoMap };
