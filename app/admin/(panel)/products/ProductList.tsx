'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Pencil, Search } from 'lucide-react';
import { formatINR, priceOf, renderSrc, type Product } from '@/lib/catalog';
import { setVisible } from '../../product-actions';

type Row = Product & { visible: boolean; updatedAt: string };

const KIND_LABEL: Record<Product['kind'], string> = { ring: 'Ring', studs: 'Stud earrings', drops: 'Drop earrings', pendant: 'Pendant', bracelet: 'Bracelet' };

export default function ProductList({ products, gold24 }: { products: Row[]; gold24: number | null }) {
  const [q, setQ] = useState('');
  const [show, setShow] = useState<'all' | 'shown' | 'hidden'>('all');
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return products.filter((p) => (show === 'all' || (show === 'shown') === p.visible) && (!t || `${p.id} ${p.name} ${KIND_LABEL[p.kind]} ${p.metal} ${p.karat}`.toLowerCase().includes(t)));
  }, [products, q, show]);

  const toggle = (p: Row) => { setBusy(p.id); start(async () => { const r = await setVisible(p.id, !p.visible); setBusy(null); if (r?.error) window.alert(r.error); }); };

  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2">
        <label className="relative flex-1 min-w-[220px]">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dlv-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, code, type…" className="h-11 w-full rounded-full border border-black/10 bg-white pl-10 pr-4 text-sm" />
        </label>
        <div role="radiogroup" aria-label="Filter" className="flex rounded-full bg-white p-1 ring-1 ring-black/10 text-sm">
          {(['all', 'shown', 'hidden'] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={show === k} onClick={() => setShow(k)}
              className={`h-9 rounded-full px-4 capitalize ${show === k ? 'bg-dlv-ink text-dlv-ivory' : 'text-dlv-muted'}`}>{k}</button>
          ))}
        </div>
      </div>

      <ul className="mt-4 divide-y divide-black/5 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
        {list.map((p) => (
          <li key={p.id} className={`flex items-center gap-3 p-3 sm:gap-4 sm:p-4 ${p.visible ? '' : 'bg-black/[0.02]'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={renderSrc(p)} alt="" className={`h-16 w-16 shrink-0 rounded-xl bg-[#f3ece2] ${p.images?.length ? 'object-cover' : 'object-contain p-1'} ${p.visible ? '' : 'opacity-50'}`} loading="lazy" />
            <div className="min-w-0 flex-1">
              <p className={`truncate font-medium ${p.visible ? '' : 'text-dlv-muted'}`}>{p.name}</p>
              <p className="truncate text-xs text-dlv-muted">{p.id} · {KIND_LABEL[p.kind]} · {p.karat}KT {p.metal} · {p.goldWeight} g{p.stoneCarat ? ` · ${p.stoneCarat} ct` : ''}{p.stock != null ? ` · stock ${p.stock}` : ''}</p>
              <p className="text-sm tabular-nums">{gold24 ? formatINR(priceOf(p, gold24)) : '—'}{!p.visible && <span className="ml-2 rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-dlv-muted">Hidden</span>}</p>
            </div>
            <button type="button" onClick={() => toggle(p)} disabled={pending && busy === p.id} aria-label={p.visible ? `Hide ${p.name} from the website` : `Show ${p.name} on the website`}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-dlv-muted hover:bg-black/5 disabled:opacity-40" title={p.visible ? 'Hide from website' : 'Show on website'}>
              {p.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
            <Link href={`/admin/products/${encodeURIComponent(p.id)}`} aria-label={`Edit ${p.name}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-dlv-muted hover:bg-black/5">
              <Pencil className="h-4 w-4" />
            </Link>
          </li>
        ))}
        {list.length === 0 && <li className="p-8 text-center text-sm text-dlv-muted">No products match.</li>}
      </ul>
    </div>
  );
}
