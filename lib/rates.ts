'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { GOLD_RATE_24K, SILVER_RATE, setLiveGold24 } from '@/lib/catalog';

/**
 * Live gold & silver rates, shared by the whole site. The server route
 * /api/rates fetches market rates (IBJA gold, MCX silver) every few hours;
 * until it answers, or if no API key is set, the sample rates are used.
 * Every price on the site reads the gold rate from here.
 */
export interface Rates {
  live: boolean;            // false = sample rates
  gold24: number;           // ₹ per gram, 24KT
  silver: number | null;    // ₹ per gram
  updated: string | null;   // ISO time of the market data
  source: string;
}

const SAMPLE: Rates = { live: false, gold24: GOLD_RATE_24K, silver: SILVER_RATE, updated: null, source: 'Sample rates' };
let current: Rates = SAMPLE;
const listeners = new Set<() => void>();
let started = false;

function load() {
  if (started) return;
  started = true;
  fetch('/api/rates')
    .then((r) => (r.ok ? r.json() : null))
    .then((d: Rates | null) => {
      if (d && d.live && d.gold24 > 0) {
        current = { ...d, silver: d.silver ?? SILVER_RATE };
        setLiveGold24(d.gold24); // every price on the site now follows the live rate
        listeners.forEach((l) => l());
      }
    })
    .catch(() => {});
}

/** Subscribe a component to the live rates (re-renders when they arrive). */
export function useRates(): Rates {
  useEffect(load, []);
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => current,
    () => SAMPLE,
  );
}

/** Purity of each karat, as hallmarked in India. */
export const PURITY: Record<number, number> = { 24: 0.995, 22: 0.916, 18: 0.75, 14: 0.585 };
