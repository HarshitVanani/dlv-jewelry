import type { Metadata } from 'next';
import TryOn from './TryOn';

export const metadata: Metadata = {
  title: 'Virtual try-on | DLV Jewellery',
  description: 'See DLV rings, bracelets, earrings and pendants on you, live through your camera.',
};

export default function Page() {
  return <TryOn />;
}
