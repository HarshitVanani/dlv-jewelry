import { getStoreRates } from '@/lib/server/rates';

/**
 * The store's current gold & silver rate for the website (set in /admin/rates).
 * Cached at the edge for a minute, so an update in the admin panel shows on
 * the site within about a minute. Without a database it reports "not live" and
 * the site keeps its sample rates.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const r = await getStoreRates();
    if (!r) return Response.json({ live: false, reason: 'not-configured' });
    return Response.json(r, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
  } catch {
    return Response.json({ live: false, reason: 'error' });
  }
}
