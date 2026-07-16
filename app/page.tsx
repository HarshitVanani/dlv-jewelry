import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import DiamondShowcase from "@/components/DiamondShowcase";
import ShowroomHub from "@/components/ShowroomHub";
import B2BInventory from "@/components/B2BInventory";
import GlobalNetwork from "@/components/GlobalNetwork";
import ReelCarousel from "@/components/ReelCarousel";
import LuxuryPopup from "@/components/LuxuryPopup";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      {/* Fires the elegant session-based concierge popup overlay */}
      <LuxuryPopup />
      {/* 01. Luminous Video Backdrop Landing Stage */}
      <Hero />
      {/* 02. Interactive 4Cs & Silhouettes Configurator Grid */}
      <DiamondShowcase />
      { /* 03. Curated Showroom Hub Visual Pillars */}
      <ShowroomHub />
      {/* 04. B2B Live Stock Portal Sheet */}
      <B2BInventory />
      {/* 05. Moving the Tanishq-style Reels Container right here above location */}
      <ReelCarousel />
      {/* 06. Testimonials Section */}
      <Testimonials />
      {/* 07. Global Infrastructure Dashboard Console */}
      <GlobalNetwork />
      {/* 08. Complete Luxury Corporate Footer Grid */}
      <Footer />
    </>
  );
}