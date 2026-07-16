'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';

const SECTIONS = [
  {
    id: 'solitaires',
    title: 'Certified Solitaires',
    subtitle: 'TYPE IIA CVD MATERIAL',
    description: 'Flawless individual masterpieces engineered for maximum fire, brilliance, and scintillation.',
    imgSrc: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=600&auto=format&fit=crop',
    tag: 'GIA & IGI Certified'
  },
  {
    id: 'parcels',
    title: 'Calibrated B2B Parcels',
    subtitle: 'PRECISION SIEVE SORTED',
    description: 'Highly consistent wholesale allocations tailored exactly to strict millimeter and sieve specifications.',
    imgSrc: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600&auto=format&fit=crop',
    tag: 'Surat Vault Allocations'
  },
  {
    id: 'fine-jewelry',
    title: 'Fine Jewelry Suite',
    subtitle: 'SUSTAINABLE HIGH JEWELRY',
    description: 'Exquisite, modern settings bridging high-end engineering design with timeless luxury aesthetics.',
    imgSrc: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600&auto=format&fit=crop',
    tag: 'Signature Collections'
  }
];

export default function ShowroomHub() {
  return (
    // WE ADDED THE ID RIGHT HERE IN THE MAIN SECTION TAG:
    <section id="showroom" className="bg-luxury-white text-luxury-dark py-28 px-6 border-t border-luxury-platinum relative overflow-hidden">
      
      {/* Soft Premium Background Aura Shimmer */}
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-luxury-goldLight/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header Layout */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <span className="h-[1px] w-8 bg-luxury-gold"></span>
              <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">The Showroom Suite</p>
            </div>
            <h2 className="text-4xl md:text-6xl font-serif font-extralight tracking-wide leading-tight text-luxury-dark">
              Curated Visual Pillars <br />
              <span className="font-light text-neutral-400 italic font-sans text-3xl md:text-5xl">of Diamond Masterpieces</span>
            </h2>
          </div>
          <p className="text-xs text-neutral-500 max-w-xs font-light leading-relaxed mt-4 md:mt-0 border-l border-luxury-gold/30 pl-4">
            Seamless navigational entry gateways designed for global elite buyers, wholesalers, and international retail jewelry houses.
          </p>
        </div>

        {/* Hardcore Luxury Category Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {SECTIONS.map((sec) => (
            <div 
              key={sec.id}
              className="group bg-luxury-alabaster border border-luxury-platinum relative flex flex-col justify-between overflow-hidden shadow-2xs hover:shadow-lg transition-all duration-500 min-h-[580px]"
            >
              
              {/* Outer image frame with custom subtle zoom scaling effect */}
              <div className="relative w-full h-[320px] bg-neutral-100 overflow-hidden border-b border-luxury-platinum">
                
                {/* Absolute Top Status Tag */}
                <div className="absolute top-4 left-4 z-20 bg-luxury-white/90 backdrop-blur-xs text-luxury-dark border border-luxury-gold/35 text-[9px] tracking-widest uppercase px-3 py-1 font-bold shadow-2xs">
                  {sec.tag}
                </div>

                {/* Main Premium Category Visual Element */}
                <img 
                  src={sec.imgSrc} 
                  alt={sec.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-750 ease-out filter brightness-[0.97] contrast-[1.02]"
                />
                
                {/* Light Luxury Glassmorphic Overlay Grid Effect */}
                <div className="absolute inset-0 bg-gradient-to-t from-luxury-alabaster/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>

              {/* Text Typography Metadata Shell */}
              <div className="p-8 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-2">
                  <span className="text-[9px] tracking-[0.3em] text-luxury-gold uppercase font-bold block">
                    {sec.subtitle}
                  </span>
                  <h3 className="text-2xl font-serif font-light text-luxury-dark tracking-wide">
                    {sec.title}
                  </h3>
                  <p className="text-xs text-neutral-500 font-light leading-relaxed pt-2">
                    {sec.description}
                  </p>
                </div>

                {/* Dynamic Micro-Border Action Trigger Line */}
                <div className="pt-4">
                  <button 
                    suppressHydrationWarning
                    className="w-full py-3.5 bg-transparent border border-neutral-300 group-hover:border-luxury-gold text-luxury-dark group-hover:bg-luxury-dark group-hover:text-luxury-white text-xs tracking-widest uppercase transition-all duration-500 rounded-none font-bold flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <span>Enter Showroom Vault</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}