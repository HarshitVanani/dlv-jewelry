import HeroSection from '@/components/store/HeroSection';
import RingBoxSection from '@/components/store/RingBoxSection';
import Showcase from '@/components/store/Showcase';
import TrustSection from '@/components/store/TrustSection';
import Reviews from '@/components/store/Reviews';
import PieceUnderstood from '@/components/store/PieceUnderstood';
import TryOnSection from '@/components/store/TryOnSection';
import GiftFinder from '@/components/store/GiftFinder';
import LabVsMined from '@/components/store/LabVsMined';
import OfferCards from '@/components/store/OfferCards';
import ContactSection from '@/components/store/ContactSection';

// DLV Jewellery storefront (concept).
export default function Home() {
  return (
    <main className="bg-dlv-ivory text-dlv-ink overflow-x-clip">
      <HeroSection />
      <OfferCards />
      <TryOnSection />
      <PieceUnderstood />
      <RingBoxSection />
      <Showcase />
      <GiftFinder />
      <LabVsMined />
      <TrustSection />
      <Reviews />
      <ContactSection />
    </main>
  );
}
