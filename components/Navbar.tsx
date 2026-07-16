'use client';

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useVault } from '@/context/VaultContext';

export default function Navbar() {
  const { savedLots } = useVault();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-luxury-white/80 backdrop-blur-md border-b border-luxury-platinum px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Identity */}
        <a href="/" className="flex flex-col select-none cursor-pointer">
          <span className="text-sm font-light tracking-[0.25em] text-luxury-dark">DEV LABTECH</span>
          <span className="text-[9px] tracking-[0.45em] text-luxury-gold uppercase font-bold mt-0.5">VENTURE</span>
        </a>

        {/* Sync Links with dynamic counter badge */}
        <div className="hidden md:flex items-center space-x-8 text-[11px] tracking-[0.2em] uppercase font-semibold text-neutral-600">
          <a href="/#" className="hover:text-luxury-gold transition-colors">The Lab</a>
          <a href="/#inventory" className="hover:text-luxury-gold transition-colors">B2B Inventory</a>
          <a href="/#showroom" className="hover:text-luxury-gold transition-colors">Fine Jewelry</a>
          <a href="/investors" className="hover:text-luxury-gold transition-colors">Investors</a>
          <a href="/custom-builder" className="hover:text-luxury-gold transition-colors">Bespoke Engine</a>

          {/* Dynamic Counter Element Display */}
          {savedLots && savedLots.length > 0 && (
            <div className="flex items-center space-x-1 text-luxury-gold bg-luxury-dark px-2.5 py-1 text-[9px] font-mono tracking-normal animate-fade-in shadow-2xs">
              <ShieldAlert className="w-3 h-3 fill-current stroke-none" />
              <span>HELD VALUATIONS: {savedLots.length}</span>
            </div>
          )}
        </div>

        {/* Action Button Terminal Wrap */}
        <div>
          <a href="/inquire">
            <button 
              suppressHydrationWarning
              className="ml-4 px-5 py-2 border border-luxury-gold text-[10px] tracking-widest uppercase text-luxury-dark hover:bg-luxury-gold hover:text-white transition-all duration-500 rounded-none bg-transparent font-medium cursor-pointer"
            >
              Inquire Now
            </button>
          </a>
        </div>

      </div>
    </nav>
  );
}