'use client';

import { useSyncExternalStore } from 'react';
import { useSite } from './site-context';

/**
 * The current time, to the minute. The first render uses the time the server
 * built the page, so server and browser HTML match; then it follows the clock.
 */
const minute = () => Math.floor(Date.now() / 60_000) * 60_000;
function subscribe(cb: () => void) {
  const t = setInterval(cb, 30_000);
  return () => clearInterval(t);
}

export function useNow() {
  const { builtAt } = useSite();
  return useSyncExternalStore(subscribe, minute, () => builtAt || minute());
}
