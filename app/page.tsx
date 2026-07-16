'use client';

import React from 'react';
import Hero from "@/components/Hero";
import DiamondShowcase from "@/components/DiamondShowcase";
import ShowroomHub from "@/components/ShowroomHub";
import B2BInventory from "@/components/B2BInventory";
import GlobalNetwork from "@/components/GlobalNetwork";
import ReelCarousel from "@/components/ReelCarousel";
import LuxuryPopup from "@/components/LuxuryPopup";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
    <main className="bg-luxury-alabaster min-h-screen relative overflow-x-hidden w-full">
      {/* Fires the elegant session-based concierge popup overlay */}
      <LuxuryPopup />
      
      {/* 01. Luminous Video Backdrop Landing Stage */}
      <Hero />
      
      {/* 02. Interactive 4Cs & Silhouettes Configurator Grid */}
      <DiamondShowcase />
      
      {/* 03. Curated Showroom Hub Visual Pillars */}
      <ShowroomHub />
      
      {/* 04. B2B Live Stock Portal Sheet */}
      <B2BInventory />
      
      {/* 05. Moving the Reels Container right here above location */}
      <ReelCarousel />
      
      {/* 06. Testimonials Section */}
      <Testimonials />
      
      {/* 07. Global Infrastructure Dashboard Console */}
      <GlobalNetwork />
    </main>
  );
}