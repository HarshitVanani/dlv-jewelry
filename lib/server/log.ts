import 'server-only';

/**
 * Structured request/event logging: one JSON line per event, which Vercel's log
 * viewer (and any log drain) can search and filter. Never log passwords,
 * cookies or personal data: IPs are shortened.
 */
export function logEvent(event: string, data: Record<string, unknown> = {}) {
  const safe = { ...data };
  if (typeof safe.ip === 'string') safe.ip = safe.ip.replace(/(\d+\.\d+)\.\d+\.\d+$/, '$1.x.x').replace(/(:[0-9a-f]*){3}$/i, ':…');
  console.log(JSON.stringify({ t: new Date().toISOString(), event, ...safe }));
}
