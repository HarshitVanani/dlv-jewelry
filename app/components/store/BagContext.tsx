'use client';

import { useCatalog } from '@/lib/catalog-context';
import { useRates } from '@/lib/rates';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { priceOf, type Metal } from '@/lib/catalog';

export interface BagLine { key: string; id: string; metal: Metal; size?: string; qty: number }

interface BagCtx {
  lines: BagLine[];
  count: number;
  total: number;
  add: (id: string, metal: Metal, size?: string) => void;
  setQty: (key: string, qty: number) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
  pulse: number; // increments on every add, used for the header animation
}

const Ctx = createContext<BagCtx | null>(null);
const STORE_KEY = 'dlv-bag-v1';

export function BagProvider({ children }: { children: ReactNode }) {
  const rates = useRates(); // bag total follows the live gold rate
  const { byId } = useCatalog();
  const [lines, setLines] = useState<BagLine[]>([]);
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) setLines(JSON.parse(saved).filter((l: BagLine) => !!byId(l.id))); // drop pieces no longer sold
    } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  }, [lines]);

  const add = useCallback((id: string, metal: Metal, size?: string) => {
    const key = `${id}|${metal}|${size ?? ''}`;
    setLines((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { key, id, metal, size, qty: 1 }];
    });
    setPulse((p) => p + 1);
    if (typeof navigator !== 'undefined' && navigator.vibrate) try { navigator.vibrate(12); } catch { /* ignore */ }
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l))));
  }, []);

  const value = useMemo(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const total = lines.reduce((s, l) => { const p = byId(l.id); return p ? s + l.qty * priceOf(p) : s; }, 0);
    return { lines, count, total, add, setQty, open, setOpen, pulse };
  }, [lines, add, setQty, open, pulse, rates.gold24, byId]); // eslint-disable-line react-hooks/exhaustive-deps

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBag() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useBag must be used inside BagProvider');
  return c;
}
