'use client';

import React from 'react';
import LuxuryPopup from "@/components/LuxuryPopup";
import Hero from "@/components/Hero";
import DiamondShowcase from "@/components/DiamondShowcase";
import ShowroomHub from "@/components/ShowroomHub";
import B2BInventory from "@/components/B2BInventory";
import ReelCarousel from "@/components/ReelCarousel";
import Testimonials from "@/components/Testimonials";
import GlobalNetwork from "@/components/GlobalNetwork";

export default function LabPage() {
  return (
    <main className="bg-luxury-alabaster min-h-screen relative overflow-x-hidden w-full">
      {/* 01. Elegant Concierge Popup Overlay */}
      <LuxuryPopup />
      
      {/* 02. Luminous Video Landing Stage (This shows first!) */}
      <Hero />
      
      {/* 03. Interactive Silhouettes Configurator Grid */}
      <DiamondShowcase />
      
      {/* 04. Curated Showroom Hub Visual Pillars */}
      <ShowroomHub />
            {/* 06. Moving Reels Container Container */}
      <ReelCarousel />
      {/* 05. B2B Live Stock Portal Sheet */}
      <B2BInventory />
      
      {/* 07. Testimonials Section */}
      <Testimonials />
      
      {/* 08. Global Infrastructure Dashboard Console */}
      <GlobalNetwork />
    </main>
  );
}