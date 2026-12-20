/** A tiny vibration on phones, only in reply to the visitor's own tap (browsers block it otherwise). */
export function buzz(pattern: number | number[]) {
  if (typeof navigator === 'undefined' || !navigator.vibrate) return;
  const ua = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
  if (ua && !ua.isActive) return;
  try { navigator.vibrate(pattern); } catch { /* ignore */ }
}
