import 'server-only';
import { getSetting, getSettingMeta, hasDatabase } from './db';

/**
 * The store's gold & silver rate, as the owner sets it in /admin/rates:
 *  - manual: the owner types today's 24KT and silver rate
 *  - auto:   market rate (IBJA gold / MCX silver from metals.dev) plus a store premium per gram
 * Every price on the site is worked out from the resulting 24KT rate.
 */
export interface RateSettings {
  mode: 'manual' | 'auto';
  manualGold24: number;     // ₹/g, 24KT (999)
  manualSilver: number;     // ₹/g
  premiumGold: number;      // ₹/g added to the market 24KT rate in auto mode (can be negative)
  premiumSilver: number;    // ₹/g added to the market silver rate in auto mode
}

export const DEFAULT_RATES: RateSettings = { mode: 'manual', manualGold24: 12943, manualSilver: 170, premiumGold: 0, premiumSilver: 0 };

export interface Market { gold24: number; silver: number | null; source: string; updated: string }

const plausible = (n: unknown, lo: number, hi: number): n is number => typeof n === 'number' && Number.isFinite(n) && n > lo && n < hi;

/** Market rates from metals.dev, cached for 8 hours (free plan: 100 requests a month). */
export async function getMarket(): Promise<Market | null> {
  const key = process.env.METALS_DEV_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://api.metals.dev/v1/latest?api_key=${encodeURIComponent(key)}&currency=INR&unit=g`, { next: { revalidate: 28800, tags: ['market'] } });
    if (!res.ok) return null;
    const d = (await res.json()) as { status?: string; metals?: Record<string, number | undefined>; timestamps?: { metal?: string }; timestamp?: string };
    const m = d.metals ?? {};
    const g = [['ibja_gold', 'IBJA'], ['mcx_gold', 'MCX'], ['gold', 'international']].find(([k]) => plausible(m[k], 1000, 100000));
    const s = [['mcx_silver', 'MCX'], ['silver', 'international']].find(([k]) => plausible(m[k], 10, 5000));
    if (d.status !== 'success' || !g) return null;
    return {
      gold24: Math.round(m[g[0]] as number),
      silver: s ? Math.round((m[s[0]] as number) * 100) / 100 : null,
      source: `${g[1]} gold${s ? ` · ${s[1]} silver` : ''}`,
      updated: d.timestamps?.metal ?? d.timestamp ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export interface StoreRates { live: boolean; gold24: number; silver: number; updated: string | null; source: string; mode: RateSettings['mode'] }

/** What the website shows and prices from. */
export async function getStoreRates(): Promise<StoreRates | null> {
  if (!hasDatabase()) return null;
  const s = await getSetting<RateSettings>('rates', DEFAULT_RATES);
  if (s.mode === 'auto') {
    const m = await getMarket();
    if (m) {
      return {
        live: true, mode: 'auto',
        gold24: Math.round(m.gold24 + s.premiumGold),
        silver: Math.round(((m.silver ?? s.manualSilver) + s.premiumSilver) * 100) / 100,
        updated: m.updated,
        source: `DLV rate · ${m.source} + store premium`,
      };
    }
    // market feed unavailable: fall back to the last rate the owner typed
  }
  const meta = await getSettingMeta('rates');
  return { live: true, mode: 'manual', gold24: s.manualGold24, silver: s.manualSilver, updated: meta?.updated_at ?? null, source: 'DLV store rate' };
}
