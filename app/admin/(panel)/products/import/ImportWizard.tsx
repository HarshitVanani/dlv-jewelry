'use client';

import type { Metal } from '@/lib/catalog';

import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { AlertTriangle, Check, ChevronDown, Download, FileSpreadsheet, ImagePlus, Loader2, RotateCcw, X } from 'lucide-react';
import { formatINR, priceOf, type Product } from '@/lib/catalog';
import { checkProduct, cleanId, type Checked } from '@/lib/admin/product-input';
import { FIELDS, mapRow, matchPhotos, photoMetal, type FieldKey } from '@/lib/admin/sheet-map';
import { autoMap, photosFromZip, readSpreadsheet, type Sheet } from '@/lib/admin/read-sheet';
import { uploadPhoto } from '@/lib/admin/photos-client';
import { commitImport, undoImport, type ImportRecord, type ImportResult } from '../../../import-actions';

interface Row { index: number; code: string; isUpdate: boolean; check: Checked; notes: string[]; photos: File[]; photoUrls: string[]; raw: ReturnType<typeof mapRow>['raw'] }

export default function ImportWizard({ gold24, history, existingProducts }: { gold24: number; history: ImportRecord[]; existingProducts: (Product & { visible: boolean })[] }) {
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [sheetFile, setSheetFile] = useState<File | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [map, setMap] = useState<Record<string, FieldKey | ''>>({});
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const [replacePhotos, setReplacePhotos] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [undoing, startUndo] = useTransition();
  const sheetInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const existing = useMemo(() => new Map(existingProducts.map((p) => [p.id.toUpperCase(), p])), [existingProducts]);

  const onSheet = async (f: File | undefined) => {
    if (!f) return;
    setError(''); setResult(null); setReading(true);
    try {
      const s = await readSpreadsheet(f);
      if (!s.rows.length) throw new Error('No product rows found in this file.');
      setSheet(s); setSheetFile(f);
      setMap(autoMap(s.headers, s.rows.slice(0, 20)));
    } catch (e) { setError((e as Error).message); setSheet(null); }
    finally { setReading(false); if (sheetInput.current) sheetInput.current.value = ''; }
  };

  const onPhotos = async (list: FileList | null) => {
    if (!list?.length) return;
    setError('');
    const out: File[] = [];
    for (const f of Array.from(list)) {
      if (/\.zip$/i.test(f.name)) { try { out.push(...(await photosFromZip(f))); } catch { setError(`${f.name} could not be opened as a ZIP.`); } }
      else if (f.type.startsWith('image/') || /\.(jpe?g|png|webp|avif|heic)$/i.test(f.name)) out.push(f);
    }
    setPhotos((p) => { const names = new Set(p.map((x) => x.name.toLowerCase())); return [...p, ...out.filter((x) => !names.has(x.name.toLowerCase()))]; });
    if (photoInput.current) photoInput.current.value = '';
  };

  const metalOf = (code: string, file: string) => {
    const b = file.toLowerCase().replace(/^.*[\\/]/, '').replace(/\.[a-z0-9]+$/, '');
    return photoMetal(code && b.startsWith(code.toLowerCase()) ? b.slice(code.length) : b);
  };
  // every row checked exactly as the server will check it
  const rows: Row[] = useMemo(() => {
    if (!sheet) return [];
    const claimed = new Set<number>();
    const mapped = sheet.rows.map((r) => mapRow(r, map));
    // exact file-name matches first, so RG-10's photos never go to RG-101
    return mapped.map((m, index) => {
      const code = cleanId(m.raw.id);
      const idx = matchPhotos(code, m.photoNames, photos).filter((i) => !claimed.has(i));
      idx.forEach((i) => claimed.add(i));
      const current = code ? existing.get(code) : undefined;
      const isUpdate = !!current;
      const check = checkProduct(m.raw, current ?? null, { keepBlanks: true }); // blanks in an update keep the current values
      return { index, code, isUpdate, check, notes: m.notes, raw: m.raw, photoUrls: m.photoUrls, photos: [...(sheet.rowPhotos.get(index) ?? []), ...idx.map((i) => photos[i])] };
    });
  }, [sheet, map, photos, existing]);

  const ok = rows.filter((r) => r.check.product);
  const bad = rows.filter((r) => !r.check.product);
  const usedPhotos = new Set(rows.flatMap((r) => r.photos));
  const loosePhotos = photos.filter((p) => !usedPhotos.has(p));
  const dupCodes = useMemo(() => { const c = new Map<string, number>(); rows.forEach((r) => r.code && c.set(r.code, (c.get(r.code) ?? 0) + 1)); return new Set([...c].filter(([, n]) => n > 1).map(([k]) => k)); }, [rows]);

  const runImport = async () => {
    setError(''); setResult(null);
    const todo = ok.filter((r) => !dupCodes.has(r.code));
    const totalPhotos = todo.reduce((s, r) => s + r.photos.length, 0);
    let done = 0;
    const payload = [];
    try {
      for (const r of todo) {
        const urls: string[] = [];
        const metalImages: Partial<Record<Metal, string[]>> = {};
        for (const f of r.photos.slice(0, 18)) {
          setProgress({ done, total: totalPhotos, label: `Uploading photos for ${r.check.product!.name}` });
          const url = await uploadPhoto(f, r.code || r.check.product!.id);
          // RG-101-rose.jpg: a photo of the piece in another metal colour
          const m = metalOf(r.code, f.name);
          if (m && m !== r.check.product!.metal) (metalImages[m] ??= []).push(url); else urls.push(url);
          done++;
        }
        payload.push({ raw: r.raw, images: [...urls, ...r.photoUrls], metalImages });
      }
      setProgress({ done, total: totalPhotos, label: 'Saving products…' });
      const res = await commitImport(sheetFile?.name ?? 'import', payload, replacePhotos);
      setResult(res);
      if (res.ok) { setSheet(null); setPhotos([]); }
      else setError(res.error ?? 'Import failed.');
    } catch (e) {
      setError(`${(e as Error).message}. Nothing was saved; you can try again.`);
    } finally { setProgress(null); }
  };

  const undo = (id: number) => startUndo(async () => {
    const r = await undoImport(id);
    if (!r.ok) setError(r.error ?? 'Could not undo.');
    else setResult(null);
  });

  // free photo previews
  const thumbs = useMemo(() => {
    const m = new Map<File, string>();
    rows.forEach((r) => r.photos.slice(0, 3).forEach((f) => m.set(f, URL.createObjectURL(f))));
    return m;
  }, [rows]);
  useEffect(() => () => thumbs.forEach((u) => URL.revokeObjectURL(u)), [thumbs]); // free old previews

  return (
    <div className="mt-6 space-y-6">
      {result?.ok && (
        <div role="status" className="rounded-2xl bg-[#e7f0e3] p-5 text-[#2f5a28]">
          <p className="flex items-center gap-2 font-medium"><Check className="h-5 w-5" /> Imported: {result.created} new, {result.updated} updated. The website shows them within a minute.</p>
          {result.skipped.length > 0 && <ul className="mt-2 text-sm text-[#7a4b10]">{result.skipped.map((s) => <li key={s.row}>Row {s.row} skipped: {s.reason}</li>)}</ul>}
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Link href="/admin/products" className="inline-flex h-10 items-center rounded-full bg-[#2f5a28] px-4 text-white">See products</Link>
            {result.importId && <button type="button" onClick={() => undo(result.importId!)} disabled={undoing} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#2f5a28]/40 px-4"><RotateCcw className="h-4 w-4" /> Undo this import</button>}
          </div>
        </div>
      )}

      {/* 1. files */}
      <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="font-display text-2xl">1. Your files</h2>
          <a href="/api/admin/template" className="inline-flex items-center gap-1.5 text-sm text-dlv-gold hover:underline"><Download className="h-4 w-4" /> Download template</a>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => sheetInput.current?.click()}
            className="flex min-h-[110px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-black/15 p-4 text-center hover:border-dlv-gold">
            {reading ? <Loader2 className="h-6 w-6 animate-spin text-dlv-gold" /> : <FileSpreadsheet className="h-6 w-6 text-dlv-gold" />}
            <span className="text-sm font-medium">{sheetFile && sheet ? sheetFile.name : 'Choose Excel or CSV'}</span>
            <span className="text-xs text-dlv-muted">{sheet ? `${sheet.rows.length} rows · sheet “${sheet.sheetName}”` : '.xlsx or .csv'}</span>
          </button>
          <button type="button" onClick={() => photoInput.current?.click()}
            className="flex min-h-[110px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-black/15 p-4 text-center hover:border-dlv-gold">
            <ImagePlus className="h-6 w-6 text-dlv-gold" />
            <span className="text-sm font-medium">{photos.length ? `${photos.length} photos added` : 'Add photos (optional)'}</span>
            <span className="text-xs text-dlv-muted">Select many photos, or a ZIP. Name them after the code: RG-101.jpg, RG-101-2.jpg</span>
          </button>
          <input ref={sheetInput} type="file" accept=".xlsx,.xlsm,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" onChange={(e) => onSheet(e.target.files?.[0])} />
          <input ref={photoInput} type="file" accept="image/*,.zip" multiple className="sr-only" onChange={(e) => onPhotos(e.target.files)} />
        </div>
        {photos.length > 0 && <button type="button" onClick={() => setPhotos([])} className="mt-2 text-xs text-dlv-muted underline">Remove all photos</button>}
        {error && <p role="alert" className="mt-4 rounded-xl bg-[#fbe9e5] px-4 py-3 text-sm text-[#8f3022]">{error}</p>}
      </section>

      {sheet && (
        <>
          {/* 2. columns */}
          <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
            <button type="button" onClick={() => setShowMap((s) => !s)} aria-expanded={showMap} className="flex w-full items-center justify-between gap-3 text-left">
              <span>
                <span className="font-display text-2xl">2. Columns</span>
                <span className="ml-3 text-sm text-dlv-muted">{Object.values(map).filter(Boolean).length} of {sheet.headers.length} matched automatically</span>
              </span>
              <ChevronDown className={`h-5 w-5 transition ${showMap ? 'rotate-180' : ''}`} />
            </button>
            {showMap && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {sheet.headers.map((h) => (
                  <label key={h} className="flex items-center gap-3 rounded-lg bg-[#f7f3ed] px-3 py-2 text-sm">
                    <span className="w-2/5 truncate font-medium" title={h}>{h}</span>
                    <select value={map[h] ?? ''} onChange={(e) => setMap((m) => ({ ...m, [h]: e.target.value as FieldKey | '' }))} className="h-9 flex-1 rounded-md border border-black/10 bg-white px-2">
                      <option value="">— Ignore —</option>
                      {FIELDS.map((f) => <option key={f.key} value={f.key} disabled={Object.entries(map).some(([hh, k]) => k === f.key && hh !== h)}>{f.label}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* 3. preview */}
          <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
            <h2 className="font-display text-2xl">3. Check before importing</h2>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-[#e7f0e3] px-3 py-1 text-[#2f5a28]">{ok.filter((r) => !r.isUpdate).length} new</span>
              <span className="rounded-full bg-[#e8eef7] px-3 py-1 text-[#27466e]">{ok.filter((r) => r.isUpdate).length} updates</span>
              {bad.length > 0 && <span className="rounded-full bg-[#fbe9e5] px-3 py-1 text-[#8f3022]">{bad.length} with problems (skipped)</span>}
              <span className="rounded-full bg-black/5 px-3 py-1">{rows.reduce((s, r) => s + r.photos.length, 0)} photos matched</span>
            </div>
            {loosePhotos.length > 0 && (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-[#fdf3e1] px-3 py-2 text-xs text-[#7a4b10]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {loosePhotos.length} photo{loosePhotos.length > 1 ? 's' : ''} didn’t match any code and won’t be used: {loosePhotos.slice(0, 6).map((f) => f.name).join(', ')}{loosePhotos.length > 6 ? '…' : ''}
              </p>
            )}
            <ul className="mt-4 divide-y divide-black/5">
              {rows.map((r) => {
                const p = r.check.product;
                const dup = dupCodes.has(r.code);
                return (
                  <li key={r.index} className="flex gap-3 py-3">
                    <div className="flex w-[84px] shrink-0 gap-1">
                      {r.photos.length ? r.photos.slice(0, 2).map((f) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={f.name} src={thumbs.get(f)} alt="" className="h-10 w-10 rounded-md bg-[#f3ece2] object-cover" />
                      )) : <span className="grid h-10 w-10 place-items-center rounded-md bg-[#f3ece2] text-[10px] text-dlv-muted">no photo</span>}
                    </div>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-dlv-muted">Row {r.index + 1}</span>
                        <span className="font-medium">{p?.name ?? String(r.raw.name ?? '—')}</span>
                        {r.code && <span className="text-xs text-dlv-muted">{r.code}</span>}
                        {p && !dup && <span className={`rounded-full px-2 py-0.5 text-[11px] ${r.isUpdate ? 'bg-[#e8eef7] text-[#27466e]' : 'bg-[#e7f0e3] text-[#2f5a28]'}`}>{r.isUpdate ? 'Update' : 'New'}</span>}
                        {(!p || dup) && <span className="rounded-full bg-[#fbe9e5] px-2 py-0.5 text-[11px] text-[#8f3022]">Skipped</span>}
                      </p>
                      {p && <p className="text-xs text-dlv-muted">{p.karat}KT {p.metal} · {p.goldWeight} g{p.stoneCarat ? ` · ${p.stoneCarat} ct × ${p.stoneCount}` : ''} · making ₹{p.makingPerGram}/g · <span className="text-dlv-ink tabular-nums">{formatINR(priceOf(p, gold24))}</span> today</p>}
                      {p && (() => { const ms = [...new Set(r.photos.map((f) => metalOf(r.code, f.name)).filter((m): m is Metal => !!m && m !== p.metal))]; return ms.length ? <p className="text-xs text-[#2f5a28]">+ photos in {ms.map((m) => `${m} gold`).join(' and ')}</p> : null; })()}
                      {dup && <p className="text-xs text-[#8f3022]">Code {r.code} appears more than once in the file</p>}
                      {r.check.errors.map((e) => <p key={e} className="text-xs text-[#8f3022]">• {e}</p>)}
                      {[...r.check.warnings, ...r.notes].map((w) => <p key={w} className="text-xs text-[#7a4b10]">• {w}</p>)}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 4. import */}
          <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
            <h2 className="font-display text-2xl">4. Import</h2>
            <label className="mt-3 flex items-start gap-2 text-sm">
              <input type="checkbox" checked={replacePhotos} onChange={(e) => setReplacePhotos(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#a8823f]" />
              <span>For products that already exist, <b>replace</b> their photos with the new ones <span className="text-dlv-muted">(otherwise new photos are added after the existing ones)</span></span>
            </label>
            {progress ? (
              <div className="mt-4">
                <p className="text-sm">{progress.label}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-dlv-gold transition-all" style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 100}%` }} /></div>
                <p className="mt-1 text-xs text-dlv-muted">{progress.done} of {progress.total} photos · keep this page open</p>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button type="button" onClick={runImport} disabled={!ok.length}
                  className="inline-flex h-12 items-center gap-2 bg-dlv-ink px-8 text-[13px] tracking-[0.18em] uppercase text-dlv-ivory hover:bg-dlv-gold transition disabled:opacity-40">
                  Import {ok.filter((r) => !dupCodes.has(r.code)).length} products
                </button>
                <button type="button" onClick={() => { setSheet(null); setPhotos([]); setSheetFile(null); }} className="inline-flex items-center gap-1 text-sm text-dlv-muted"><X className="h-4 w-4" /> Start over</button>
              </div>
            )}
          </section>
        </>
      )}

      {history.length > 0 && (
        <section className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-black/5">
          <h2 className="font-display text-2xl">Recent imports</h2>
          <ul className="mt-3 divide-y divide-black/5 text-sm">
            {history.map((h) => (
              <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span>
                  <span className="font-medium">{h.file_name}</span>
                  <span className="ml-2 text-dlv-muted">{new Date(h.at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} · {h.created} new, {h.updated} updated</span>
                </span>
                {h.undone_at ? <span className="text-xs text-dlv-muted">Undone</span> : (
                  <button type="button" onClick={() => { if (confirm(`Undo the import of ${h.file_name}? New products from it are removed and updated ones go back to how they were.`)) undo(h.id); }} disabled={undoing}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/15 px-3 text-xs hover:border-dlv-ink disabled:opacity-40">
                    <RotateCcw className="h-3.5 w-3.5" /> Undo
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
