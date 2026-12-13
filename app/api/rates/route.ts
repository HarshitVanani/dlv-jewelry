/**
 * Live gold & silver rates for the site, from metals.dev (INR per gram).
 * Gold: IBJA benchmark (India Bullion & Jewellers Association), falling back to
 * MCX, then the international spot price. Silver: MCX, falling back to spot.
 *
 * The free plan allows 100 requests a month, so the answer is cached and
 * refreshed at most every 8 hours (~90 requests a month), shared by all visitors.
 * Set METALS_DEV_API_KEY in Vercel → Project → Settings → Environment Variables.
 */
export const revalidate = 28800; // 8 hours

type MetalsDev = {
  status?: string;
  metals?: Record<string, number | undefined>;
  timestamps?: { metal?: string };
  timestamp?: string;
};

const plausible = (n: unknown, lo: number, hi: number): n is number => typeof n === 'number' && Number.isFinite(n) && n > lo && n < hi;

export async function GET() {
  const key = process.env.METALS_DEV_API_KEY;
  if (!key) return Response.json({ live: false, reason: 'not-configured' });
  try {
    const url = `https://api.metals.dev/v1/latest?api_key=${encodeURIComponent(key)}&currency=INR&unit=g`;
    const res = await fetch(url, { next: { revalidate } });
    if (!res.ok) return Response.json({ live: false, reason: `http-${res.status}` });
    const d = (await res.json()) as MetalsDev;
    const m = d.metals ?? {};
    const goldPick = [['ibja_gold', 'IBJA'], ['mcx_gold', 'MCX'], ['gold', 'international spot']].find(([k]) => plausible(m[k], 1000, 100000));
    const silverPick = [['mcx_silver', 'MCX'], ['silver', 'international spot']].find(([k]) => plausible(m[k], 10, 5000));
    if (d.status !== 'success' || !goldPick) return Response.json({ live: false, reason: 'bad-data' });
    return Response.json({
      live: true,
      gold24: Math.round(m[goldPick[0]] as number),
      silver: silverPick ? Math.round((m[silverPick[0]] as number) * 100) / 100 : null,
      updated: d.timestamps?.metal ?? d.timestamp ?? new Date().toISOString(),
      source: `Gold: ${goldPick[1]}${silverPick ? ` · Silver: ${silverPick[1]}` : ''} · via metals.dev`,
    });
  } catch {
    return Response.json({ live: false, reason: 'fetch-failed' });
  }
}
