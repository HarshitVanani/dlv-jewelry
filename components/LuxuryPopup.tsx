'use client';

import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';

export default function LuxuryPopup() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Delay the popup by 2.5 seconds after page load for premium execution feel
    const timer = setTimeout(() => {
      const hasSeenPopup = sessionStorage.getItem('hasSeenLuxuryPopup');
      if (!hasSeenPopup) {
        setIsOpen(true);
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem('hasSeenLuxuryPopup', 'true');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-luxury-dark/40 backdrop-blur-md transition-all duration-500">
      
      {/* Container Box */}
      <div className="relative w-full max-w-md bg-luxury-white border border-luxury-goldLight p-8 text-center shadow-2xl animate-fade-in">
        
        {/* Absolute Top Accent Ribbon */}
        <div className="absolute top-0 left-6 -translate-y-1/2 bg-luxury-gold text-luxury-white text-[9px] tracking-[0.2em] uppercase px-3 py-1 font-bold">
          Find Your Perfect Piece
        </div>

        {/* Close Button */}
        <button 
          onClick={handleClose} 
          className="absolute top-4 right-4 text-neutral-400 hover:text-luxury-dark transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Content Elements */}
        <div className="mt-6 space-y-6">
          <div className="flex justify-center text-luxury-gold">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>

          <h3 className="text-2xl md:text-3xl font-serif font-light tracking-wide text-luxury-dark leading-tight">
            Hi, Looking For <br />
            <span className="font-normal text-luxury-gold">Something Special?</span>
          </h3>

          {/* Core Selection Button Option Grid */}
          <div className="pt-2">
            <button 
              onClick={handleClose}
              className="w-full p-5 border border-luxury-gold bg-luxury-alabaster hover:bg-luxury-platinum text-left transition-all duration-305 flex items-center justify-between group cursor-pointer"
            >
              <div className="space-y-1">
                <p className="text-sm font-serif font-semibold text-luxury-dark">Yes, Something unique!</p>
                <p className="text-[11px] text-neutral-400 font-light">Explore custom high-grade CVD solitaires</p>
              </div>
              
              {/* Decorative Circle Icon Mimicking Box Image Asset */}
              <div className="w-12 h-12 bg-luxury-platinum rounded-full border border-luxury-gold/30 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                <div className="w-6 h-6 border border-luxury-gold rotate-45" />
              </div>
            </button>
          </div>

          {/* Dismiss Action */}
          <button 
            onClick={handleClose}
            className="text-xs tracking-widest text-neutral-400 hover:text-luxury-dark uppercase transition-colors pt-2 font-medium cursor-pointer block mx-auto underline underline-offset-4"
          >
            I'm just browsing
          </button>
        </div>

      </div>
    </div>
  );
}