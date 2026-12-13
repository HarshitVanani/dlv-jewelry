'use client';

import React from 'react';

export default function Hero() {
  return (
    <section className="relative w-full h-screen bg-luxury-alabaster overflow-hidden flex items-center justify-center">
      
      {/* Background Layer */}
      <div className="absolute inset-0 w-full h-full z-0">
        {/* Luminous, bright gradient overlay that softens the video below */}
        <div className="absolute inset-0 bg-gradient-to-b from-luxury-white/40 via-luxury-alabaster/80 to-luxury-alabaster z-10" />
        
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover scale-105 opacity-40 filter contrast-125 brightness-110"
          src="https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-41753-large.mp4"
        />
      </div>

      {/* Main Content Area */}
      <div className="relative z-20 text-center px-6 max-w-4xl mx-auto space-y-6 mt-16">
        <p className="text-xs uppercase tracking-[0.4em] text-luxury-gold font-semibold">
          Next-Generation Diamond Cultivation
        </p>
        
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-light tracking-wide text-luxury-dark font-serif leading-tight">
          Shaping the Future <br />
          <span className="font-extralight text-neutral-500 italic">of Sustainable Luxury</span>
        </h1>
        
        <p className="text-sm md:text-base text-neutral-600 max-w-xl mx-auto font-light leading-relaxed">
          Dev Labtech Venture bridges precision engineering with flawless design, manufacturing premier eco-friendly lab-grown diamonds for global markets.
        </p>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            suppressHydrationWarning // <-- Added
            className="w-full sm:w-auto px-8 py-3.5 bg-luxury-dark text-luxury-white font-medium text-xs tracking-widest uppercase hover:bg-luxury-gold transition-all duration-500 rounded-none shadow-md cursor-pointer"
          >
            Explore The Lab
          </button>
          <button 
            suppressHydrationWarning // <-- Added
            className="w-full sm:w-auto px-8 py-3.5 border border-luxury-gold bg-luxury-white/40 backdrop-blur-sm text-luxury-dark text-xs tracking-widest uppercase hover:bg-luxury-platinum transition-all duration-500 rounded-none font-medium cursor-pointer"
          >
            B2B Marketplace
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="absolute bottom-8 left-0 w-full z-20 hidden md:flex justify-between px-12 text-[10px] tracking-[0.25em] text-neutral-400 uppercase font-medium">
        <div>BSE Listed Company</div>
        <div className="animate-bounce text-luxury-gold">↓ Scroll to Discover</div>
        <div>Surat • Mumbai • Dubai • USA</div>
      </div>

    </section>
  );
}