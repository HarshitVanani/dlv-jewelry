import HeroSection from '@/components/store/HeroSection';
import RingBoxSection from '@/components/store/RingBoxSection';
import Showcase from '@/components/store/Showcase';
import Promise from '@/components/store/Promise';
import PieceUnderstood from '@/components/store/PieceUnderstood';
import TryOnSection from '@/components/store/TryOnSection';

// DLV Jewelry storefront. The previous Dev Labtech homepage now lives at /lab.
export default function Home() {
  return (
    <main className="bg-dlv-ivory text-dlv-ink overflow-x-clip">
      <HeroSection />
      <TryOnSection />
      <PieceUnderstood />
      <RingBoxSection />
      <Showcase />
      <Promise />
    </main>
  );
}
