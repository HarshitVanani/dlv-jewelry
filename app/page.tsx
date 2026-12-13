import HeroSection from '@/components/store/HeroSection';
import RingBoxSection from '@/components/store/RingBoxSection';
import Showcase from '@/components/store/Showcase';
import TrustSection from '@/components/store/TrustSection';
import Reviews from '@/components/store/Reviews';
import PieceUnderstood from '@/components/store/PieceUnderstood';
import TryOnSection from '@/components/store/TryOnSection';
import GiftFinder from '@/components/store/GiftFinder';
import LabVsMined from '@/components/store/LabVsMined';

// DLV Jewellery storefront. The previous Dev Labtech homepage now lives at /lab.
export default function Home() {
  return (
    <main className="bg-dlv-ivory text-dlv-ink overflow-x-clip">
      <HeroSection />
      <TryOnSection />
      <PieceUnderstood />
      <RingBoxSection />
      <Showcase />
      <GiftFinder />
      <LabVsMined />
      <TrustSection />
      <Reviews />
    </main>
  );
}
