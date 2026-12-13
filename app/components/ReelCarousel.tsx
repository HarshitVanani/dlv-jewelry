'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Play, ShoppingBag } from 'lucide-react';

const REELS = [
  {
    id: 1,
    videoSrc: 'https://assets.mixkit.co/videos/preview/mixkit-girl-holding-a-sparkling-ring-43187-large.mp4',
    title: 'Glamour Halo Diamond Bangle',
    tag: 'Surat Collection'
  },
  {
    id: 2,
    videoSrc: 'https://assets.mixkit.co/videos/preview/mixkit-close-up-of-hands-holding-precious-stones-43188-large.mp4',
    title: 'Array Emerald Cut Ring',
    tag: 'B2B Priority Allocation'
  },
  {
    id: 3,
    videoSrc: 'https://assets.mixkit.co/videos/preview/mixkit-woman-showing-off-her-diamond-necklace-43189-large.mp4',
    title: 'Imperial Solitaire Drop Pendant',
    tag: 'VVS1 Clarity Grade'
  }
];

export default function ReelCarousel() {
  const [activeIndex, setActiveIndex] = useState(1);

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % REELS.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + REELS.length) % REELS.length);
  };

  return (
    <section className="bg-luxury-white text-luxury-dark py-24 px-6 border-t border-luxury-platinum relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Block */}
        <div className="text-center space-y-3 mb-16">
          <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">Styling 101 With Diamonds</p>
          <h2 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-luxury-dark">Trendsetting Motion Showroom</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-2"></div>
        </div>

        {/* 3D Stack Slider Container */}
        <div className="relative h-[550px] flex items-center justify-center max-w-4xl mx-auto">
          
          {/* Navigation Triggers */}
          <button 
            onClick={handlePrev} 
            className="absolute left-4 z-45 p-3 rounded-full bg-luxury-white border border-luxury-platinum hover:border-luxury-gold transition-colors text-luxury-dark cursor-pointer shadow-md"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <button 
            onClick={handleNext} 
            className="absolute right-4 z-45 p-3 rounded-full bg-luxury-white border border-luxury-platinum hover:border-luxury-gold transition-colors text-luxury-dark cursor-pointer shadow-md"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Loop Array Rendering Visual Stack Layers */}
          {REELS.map((reel, idx) => {
            // Logic to calculate layered positioning offsets
            let positionClass = "opacity-0 scale-75 pointer-events-none z-10 translate-x-full";
            
            if (idx === activeIndex) {
              // Center Focus Reel Card
              positionClass = "opacity-100 scale-100 z-30 translate-x-0 shadow-2xl border-luxury-gold";
            } else if (idx === (activeIndex - 1 + REELS.length) % REELS.length) {
              // Left Layer Card
              positionClass = "opacity-40 scale-85 z-20 -translate-x-32 filter blur-[1px] pointer-events-none";
            } else {
              // Right Layer Card
              positionClass = "opacity-40 scale-85 z-20 translate-x-32 filter blur-[1px] pointer-events-none";
            }

            return (
              <div
                key={reel.id}
                className={`absolute w-[280px] h-[480px] bg-luxury-dark border transition-all duration-700 ease-in-out overflow-hidden rounded-none ${positionClass}`}
              >
                {/* Embedded Loop Video */}
                <video
                  src={reel.videoSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover opacity-80"
                />

                {/* Dark Inner Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80" />

                {/* Play Graphic Indicator Top Corner */}
                <div className="absolute top-4 right-4 p-2 bg-black/40 backdrop-blur-sm border border-white/10 text-white rounded-none">
                  <Play className="w-3 h-3 fill-white" />
                </div>

                {/* Bottom Interactive Product Summary Widget (Matching Screenshot Detail) */}
                <div className="absolute bottom-4 left-4 right-4 bg-luxury-white/95 backdrop-blur-md p-3 border border-luxury-goldLight flex items-center justify-between">
                  <div className="space-y-0.5 max-w-[75%]">
                    <h4 className="text-[11px] font-bold tracking-wide text-luxury-dark truncate">{reel.title}</h4>
                    <p className="text-[9px] text-luxury-gold tracking-widest uppercase font-semibold">{reel.tag}</p>
                  </div>
                  <button className="p-2 bg-luxury-dark text-luxury-white hover:bg-luxury-gold transition-colors rounded-none cursor-pointer">
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

        </div>

      </div>
    </section>
  );
}