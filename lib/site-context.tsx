'use client';

import { createContext, useCallback, useContext } from 'react';
import { DEFAULT_SETTINGS, waLink, type Banner, type StoreReview, type StoreSettings } from './site-content';

/**
 * Store settings, banners and reviews from the admin panel, passed down by the
 * root layout (cached on the server, refreshed on every admin change).
 */
export interface SiteData {
  settings: StoreSettings;
  banners: Banner[];
  reviews: StoreReview[];
  /** When the server built this page (ms). Used for the first render so server and browser agree. */
  builtAt: number;
}

const FALLBACK: SiteData = { settings: DEFAULT_SETTINGS, banners: [], reviews: [], builtAt: 0 };
const Ctx = createContext<SiteData>(FALLBACK);

export function SiteProvider({ value, children }: { value: SiteData; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSite = () => useContext(Ctx);

/** Builds a WhatsApp link to the store's number with a message filled in. */
export function useWhatsApp() {
  const { whatsapp } = useContext(Ctx).settings;
  return useCallback((text: string) => waLink(whatsapp, text), [whatsapp]);
}
