'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 w-full z-[100] bg-luxury-white/90 backdrop-blur-md border-b border-luxury-platinum transition-all duration-300">
      <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
        
        {/* Brand Logo Identity */}
        <Link href="/" className="flex items-center space-x-3 group cursor-pointer">
          
          {/* Luminous Circular Logo Container */}
          <div className="w-10 h-10 rounded-full flex items-center justify-center border border-luxury-gold/30 overflow-hidden shrink-0 bg-luxury-dark relative">
            <Image 
              src="/logo.avif" 
              alt="Dev Labtech Logo"
              fill
              className="object-cover"
              priority
            />
          </div>
          
          {/* Brand Name Labels */}
          <div className="flex flex-col">
            <span className="text-xs font-serif tracking-[0.25em] text-luxury-dark uppercase font-semibold">Dev Labtech</span>
            <span className="text-[8px] tracking-[0.35em] text-neutral-400 uppercase font-bold">Venture</span>
          </div>
        </Link>

        {/* Core Navigation Pathways */}
        <div className="hidden lg:flex items-center space-x-10 text-[10px] tracking-[0.25em] uppercase font-bold text-neutral-500">
          <Link href="/education" className="hover:text-luxury-gold transition-colors duration-300">The Lab</Link>
          <Link href="/#inventory" className="hover:text-luxury-gold transition-colors duration-300">B2B Inventory</Link>
          <Link href="/#showroom" className="hover:text-luxury-gold transition-colors duration-300">Fine Jewelry</Link>
          <Link href="/investors" className="hover:text-luxury-gold transition-colors duration-300">Investors</Link>
          <Link href="/custom-builder" className="hover:text-luxury-gold transition-colors duration-300">Bespoke Engine</Link>
        </div>

        {/* Direct Action Terminal */}
        <div className="hidden md:block">
          <Link href="/inquire" className="px-7 py-3 bg-luxury-dark text-luxury-white hover:bg-luxury-gold text-[10px] font-bold tracking-widest uppercase transition-colors duration-500 rounded-none shadow-sm inline-block">
            Inquire Now
          </Link>
        </div>

      </div>
    </nav>
  );
}