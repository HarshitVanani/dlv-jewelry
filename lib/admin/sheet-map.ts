import type { Metal } from '@/lib/catalog';
import type { Raw } from './product-input';
import { num } from './product-input';

/**
 * Matches a shop's spreadsheet columns to product fields, whatever they call
 * them ("Design No", "Net Wt", "Dia Ct", "MC/gm"…), and turns each row into
 * raw product fields for checkProduct().
 */

export type FieldKey =
  | 'id' | 'name' | 'kind' | 'shape' | 'metal' | 'karat' | 'goldWeight' | 'grossWeight' | 'stoneCarat' | 'stoneCount'
  | 'stoneValue' | 'stoneRate' | 'makingPerGram' | 'makingTotal' | 'stock' | 'tag' | 'description' | 'visible' | 'photos'
  | 'halo' | 'pave' | 'sides' | 'flower' | 'accent' | 'centre' | 'price';

export const FIELDS: { key: FieldKey; label: string; hint?: string; syn: string[] }[] = [
  { key: 'id', label: 'Product code', hint: 'Used to match photos and to update a product later', syn: ['code', 'sku', 'itemcode', 'productcode', 'designno', 'designnumber', 'design', 'styleno', 'style', 'tagno', 'article', 'articleno', 'id', 'barcode', 'srno', 'itemno', 'refno'] },
  { key: 'name', label: 'Name', syn: ['name', 'productname', 'itemname', 'title', 'designname', 'product'] },
  { key: 'kind', label: 'Type', hint: 'Ring, earrings, pendant, bracelet…', syn: ['type', 'category', 'itemtype', 'producttype', 'jewellerytype', 'jewelrytype', 'item', 'ornament', 'cat'] },
  { key: 'shape', label: 'Diamond shape', syn: ['shape', 'diamondshape', 'stoneshape', 'cut', 'diashape'] },
  { key: 'metal', label: 'Metal colour', syn: ['metal', 'goldcolour', 'goldcolor', 'colour', 'color', 'metalcolour', 'metalcolor', 'tone'] },
  { key: 'karat', label: 'Karat / purity', syn: ['karat', 'kt', 'purity', 'goldpurity', 'goldkt', 'ktpurity', 'karatage', 'fineness'] },
  { key: 'goldWeight', label: 'Net gold weight (g)', syn: ['netwt', 'netweight', 'goldwt', 'goldweight', 'netgoldwt', 'metalweight', 'metalwt', 'nwt', 'weight', 'wt', 'wtg', 'netwtg', 'goldwtg', 'nettwt'] },
  { key: 'grossWeight', label: 'Gross weight (g)', hint: 'Net gold weight is worked out by taking the diamonds off (1 ct = 0.2 g)', syn: ['grosswt', 'grossweight', 'gwt', 'totalwt', 'totalweight', 'grosswtg'] },
  { key: 'stoneCarat', label: 'Diamond weight (ct)', syn: ['diamondct', 'diact', 'diawt', 'diamondwt', 'diamondweight', 'ct', 'cts', 'totalcarat', 'diamondcarat', 'stonewt', 'dwt', 'diamondcts', 'diacts'] },
  { key: 'stoneCount', label: 'Number of stones', syn: ['pcs', 'diamondpcs', 'diapcs', 'noofstones', 'stones', 'stonecount', 'diamondcount', 'noofdiamonds', 'diamondqty', 'diaqty', 'stonepcs'] },
  { key: 'stoneValue', label: 'Diamond value (₹)', syn: ['diamondvalue', 'diavalue', 'diamondamount', 'diaamt', 'diamondamt', 'stonevalue', 'diamondprice', 'stoneamount', 'stoneamt', 'diamondcost'] },
  { key: 'stoneRate', label: 'Diamond rate (₹ per ct)', hint: 'Diamond value = rate × carat', syn: ['diamondrate', 'diarate', 'rateperct', 'diamondratepercarat', 'diamondratepct', 'diarateperct', 'ratect', 'ctrate', 'diaratect', 'diamondratect', 'diaratepct', 'stonerate'] },
  { key: 'makingPerGram', label: 'Making (₹ per g)', syn: ['making', 'makingcharge', 'makingcharges', 'labour', 'labor', 'mc', 'makingpergram', 'makingperg', 'makingg', 'mcpergm', 'mcgm', 'labourrate', 'mcperg', 'makingpergm', 'makingrate'] },
  { key: 'makingTotal', label: 'Making (₹ total)', hint: 'Divided by the gold weight', syn: ['makingamount', 'makingamt', 'totalmaking', 'mcamount', 'mcamt', 'labouramount', 'labouramt'] },
  { key: 'stock', label: 'Stock', syn: ['stock', 'qty', 'quantity', 'pieces', 'instock', 'available'] },
  { key: 'tag', label: 'Label (New / Bestseller)', syn: ['tag', 'label', 'badge', 'ribbon'] },
  { key: 'description', label: 'Description', syn: ['description', 'details', 'remarks', 'notes', 'desc', 'about'] },
  { key: 'visible', label: 'Show on website', syn: ['show', 'visible', 'active', 'online', 'publish', 'live', 'website'] },
  { key: 'photos', label: 'Photo file names', hint: 'e.g. RG-101.jpg, RG-101-2.jpg', syn: ['photo', 'photos', 'image', 'images', 'picture', 'pictures', 'photofile', 'imagename', 'imagefile', 'photoname', 'img'] },
  { key: 'halo', label: 'Halo (yes/no)', syn: ['halo'] },
  { key: 'pave', label: 'Pavé band (yes/no)', syn: ['pave', 'paveband'] },
  { key: 'sides', label: 'Side stones (yes/no)', syn: ['sides', 'sidestones', 'trilogy'] },
  { key: 'flower', label: 'Flower cluster (yes/no)', syn: ['flower', 'cluster'] },
  { key: 'accent', label: 'Coloured accent stones', syn: ['accent', 'accentstone', 'colourstone', 'colorstone', 'gemstone'] },
  { key: 'centre', label: 'Coloured centre stone', syn: ['centre', 'center', 'centrestone', 'centerstone'] },
  { key: 'price', label: 'Price / MRP (not used)', hint: 'Prices are worked out from today’s gold rate', syn: ['price', 'mrp', 'amount', 'total', 'sellingprice', 'totalamount', 'value', 'rate'] },
];

export const norm = (h: string) => h.toLowerCase().replace(/\(.*?\)/g, (m) => m.replace(/[()]/g, '')).replace(/[^a-z0-9]/g, '');

/** "Carat" means gold purity if its values are 14/18/22/585/750/916, else diamond weight. */
function looksLikePurity(values: string[]) {
  const v = values.map((x) => x.trim()).filter(Boolean);
  return v.length > 0 && v.every((x) => /^(14|18|22|585|750|916)\s*(k|kt|ct)?$/i.test(x));
}

export function autoMap(headers: string[], sample: Record<string, string>[]): Record<string, FieldKey | ''> {
  const out: Record<string, FieldKey | ''> = {};
  const used = new Set<FieldKey>();
  const take = (h: string, k: FieldKey) => { if (!used.has(k)) { out[h] = k; used.add(k); return true; } return false; };
  // 1) exact synonyms
  for (const h of headers) {
    const n = norm(h);
    if (!n) { out[h] = ''; continue; }
    if (n === 'carat' || n === 'carats') { take(h, looksLikePurity(sample.map((r) => r[h] ?? '')) ? 'karat' : 'stoneCarat'); continue; }
    const f = FIELDS.find((f) => f.syn.includes(n));
    if (f && take(h, f.key)) continue;
    out[h] = '';
  }
  // 2) looser matches for what's left
  for (const h of headers) {
    if (out[h]) continue;
    const n = norm(h);
    const guess: FieldKey | null =
      /net.*w|gold.*w/.test(n) ? 'goldWeight' : /gross/.test(n) ? 'grossWeight' :
      /(dia|diamond|stone).*rate/.test(n) ? 'stoneRate' : /(dia|diamond|stone).*(val|amt|amount|price)/.test(n) ? 'stoneValue' :
      /(dia|diamond|stone).*(ct|carat|wt|weight)/.test(n) ? 'stoneCarat' : /(dia|diamond|stone).*(pc|count|qty|no)/.test(n) ? 'stoneCount' :
      /(making|labou?r|mc).*(amt|amount|total)/.test(n) ? 'makingTotal' : /making|labou?r|^mc/.test(n) ? 'makingPerGram' :
      /purity|karat|\bkt/.test(n) ? 'karat' : /photo|image|img|pic/.test(n) ? 'photos' : /design|code|sku|style/.test(n) ? 'id' : /name|title/.test(n) ? 'name' : null;
    if (guess) take(h, guess);
  }
  return out;
}

export interface MappedRow { raw: Raw; photoNames: string[]; photoUrls: string[]; notes: string[] }

/** One sheet row → raw product fields (plus photo file names and notes about derived values). */
export function mapRow(row: Record<string, string>, map: Record<string, FieldKey | ''>): MappedRow {
  const by: Partial<Record<FieldKey, string>> = {};
  for (const [h, k] of Object.entries(map)) if (k && row[h] != null && String(row[h]).trim() !== '') by[k] = String(row[h]).trim();
  const notes: string[] = [];
  const raw: Raw = {
    id: by.id, name: by.name, kind: by.kind, shape: by.shape, metal: by.metal, karat: by.karat,
    goldWeight: by.goldWeight, stoneCarat: by.stoneCarat, stoneCount: by.stoneCount, stoneValue: by.stoneValue,
    makingPerGram: by.makingPerGram, stock: by.stock, tag: by.tag, description: by.description,
    halo: by.halo, pave: by.pave, sides: by.sides, flower: by.flower, accent: by.accent, centre: by.centre,
    ...(by.visible !== undefined ? { visible: by.visible } : {}),
  };
  // the type column sometimes holds "Diamond Ring 18K" – reuse it for karat if no purity column
  if (!raw.karat && by.kind) { const m = by.kind.match(/\b(14|18|22)\s*k/i); if (m) raw.karat = m[1]; }
  if (!raw.name && by.id && by.kind) raw.name = `${by.kind} ${by.id}`;
  if (!raw.goldWeight && by.grossWeight) {
    const g = num(by.grossWeight), ct = num(by.stoneCarat ?? '0') || 0;
    if (g > 0) { raw.goldWeight = String(Math.round((g - ct * 0.2) * 1000) / 1000); if (ct > 0) notes.push(`Net gold ${raw.goldWeight} g = gross ${g} g − diamonds ${ct} ct × 0.2`); }
  }
  if (!raw.stoneValue && by.stoneRate && by.stoneCarat) {
    const v = Math.round(num(by.stoneRate) * num(by.stoneCarat));
    if (v > 0) { raw.stoneValue = String(v); notes.push(`Diamond value ₹${v.toLocaleString('en-IN')} = ₹${num(by.stoneRate).toLocaleString('en-IN')}/ct × ${by.stoneCarat} ct`); }
  }
  if (!raw.makingPerGram && by.makingTotal) {
    const w = num(raw.goldWeight as string), t = num(by.makingTotal);
    if (w > 0 && t >= 0) { raw.makingPerGram = String(Math.round(t / w)); notes.push(`Making ₹${raw.makingPerGram}/g = ₹${t.toLocaleString('en-IN')} ÷ ${w} g`); }
  }
  if (by.price) notes.push('Price column not used: prices follow today’s gold rate');
  const listed = (by.photos ?? '').split(/[,;|\n]+/).map((x) => x.trim()).filter(Boolean);
  // web addresses (from a backup export) are used as they are; anything else is a file name to match
  const isUrl = (x: string) => /^https:\/\//.test(x) || x.startsWith('/_uploads/');
  const photoUrls = listed.filter(isUrl);
  const photoNames = listed.filter((x) => !isUrl(x));
  if (photoUrls.length) notes.push(`${photoUrls.length} photo${photoUrls.length > 1 ? 's' : ''} from the backup kept`);
  return { raw, photoNames, photoUrls, notes };
}

/** Which uploaded photos belong to a product: listed names, or files named after its code (RG-101, RG-101-2, RG-101 (3)…). */
/** Metal named in a photo's file name after the code: RG-101-rose.jpg, RG-101_WG-2.jpg … */
export function photoMetal(nameAfterCode: string): Metal | null {
  const t = nameAfterCode.toLowerCase();
  if (/(^|[^a-z])(rose|rg|pink)([^a-z]|$)/.test(t)) return 'rose';
  if (/(^|[^a-z])(white|wg)([^a-z]|$)/.test(t)) return 'white';
  if (/(^|[^a-z])(yellow|yg)([^a-z]|$)/.test(t)) return 'yellow';
  return null;
}

export function matchPhotos(code: string, listed: string[], files: { name: string }[]): number[] {
  const base = (n: string) => n.toLowerCase().replace(/^.*[\\/]/, '').replace(/\.[a-z0-9]+$/, '').trim();
  const idx: number[] = [];
  const c = code.toLowerCase();
  if (listed.length) {
    for (const want of listed) {
      const w = base(want);
      const i = files.findIndex((f) => base(f.name) === w);
      if (i >= 0 && !idx.includes(i)) idx.push(i);
    }
    // photos in the other metal colours count even when the Photos column does not list them
    if (c) files.forEach((f, i) => { const b = base(f.name); if (!idx.includes(i) && b.startsWith(c) && /^[\s_-]/.test(b.slice(c.length)) && photoMetal(b.slice(c.length))) idx.push(i); });
    return idx;
  }
  if (!c) return idx;
  // the code, then optionally a separator and a photo number/word: RG-101, RG-101-2, RG-101_front, RG-101 (3)
  const re = new RegExp(`^${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:(?:[\\s_-]+\\(?[a-z0-9]{1,8}\\)?){1,2}|\\s*\\(\\d{1,2}\\))?$`);
  files.forEach((f, i) => { if (re.test(base(f.name))) idx.push(i); });
  // main photo first (no number), then by number: RG-101, RG-101-2, RG-101 (3), RG-101-10
  const order = (n: string) => { const rest = base(n).slice(c.length); const d = rest.match(/\d+/); return (photoMetal(rest) ? 100 : 0) + (rest ? (d ? Number(d[0]) : 0.5) : 0); };
  return idx.sort((a, b) => order(files[a].name) - order(files[b].name));
}
