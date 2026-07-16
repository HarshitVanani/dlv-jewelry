'use client';

import React, { useState } from 'react';
import { ShieldAlert, X, Trash2, ArrowRight } from 'lucide-react';
import { useVault } from '@/context/VaultContext';

export default function Navbar() {
  const { savedLots, toggleLotAllocation } = useVault();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <>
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

            {/* Dynamic Counter Element Trigger Display */}
            {savedLots && savedLots.length > 0 && (
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="flex items-center space-x-1.5 text-luxury-gold bg-luxury-dark px-2.5 py-1 text-[9px] font-mono tracking-normal hover:bg-luxury-gold hover:text-luxury-white transition-colors cursor-pointer shadow-2xs animate-fade-in"
              >
                <ShieldAlert className="w-3 h-3 fill-current" />
                <span>HELD VALUATIONS: {savedLots.length}</span>
              </button>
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

      {/* Slide-Out Premium Vault Drawer Overlay */}
      <div 
        className={`fixed inset-0 z-50 bg-luxury-dark/40 backdrop-blur-xs transition-opacity duration-500 ${
          isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsDrawerOpen(false)}
      />

      {/* Drawer Surface Window Container */}
      <div 
        className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-luxury-white border-l border-luxury-platinum shadow-2xl flex flex-col transition-transform duration-500 transform ${
          isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header Segment */}
        <div className="p-6 border-b border-luxury-platinum flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[9px] tracking-[0.3em] text-luxury-gold uppercase font-bold">Secure Manifest</p>
            <h3 className="text-base font-serif font-light tracking-wide text-luxury-dark">Allocation Vault</h3>
          </div>
          <button 
            onClick={() => setIsDrawerOpen(false)}
            className="p-1.5 hover:bg-luxury-alabaster text-neutral-400 hover:text-luxury-dark transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Saved Lots Listing Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {savedLots && savedLots.length > 0 ? (
            savedLots.map((lot) => (
              <div key={lot.lotId} className="border border-luxury-platinum bg-luxury-alabaster/40 p-4 flex items-center justify-between shadow-2xs">
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono font-bold tracking-wider text-luxury-dark">{lot.lotId}</div>
                  <div className="text-[11px] text-neutral-500 font-medium space-x-2">
                    <span>{lot.shape}</span>
                    <span className="text-luxury-platinum">|</span>
                    <span className="font-mono text-luxury-dark">{lot.carat.toFixed(2)} CT</span>
                    <span className="text-luxury-platinum">|</span>
                    <span className="text-luxury-gold font-bold">{lot.clarity}</span>
                  </div>
                </div>
                <button
                  onClick={() => toggleLotAllocation(lot)}
                  className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  title="Release Hold Allocation"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-neutral-400 py-12">
              <ShieldAlert className="w-8 h-8 stroke-[1.25] text-neutral-300" />
              <p className="text-xs font-light italic">Your institutional vault drawer is empty.</p>
            </div>
          )}
        </div>

        {/* Drawer Bottom Checkout Action Gateway */}
        {savedLots && savedLots.length > 0 && (
          <div className="p-6 border-t border-luxury-platinum bg-luxury-alabaster/50 space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-neutral-500 uppercase tracking-wider">Total Allocated Mass</span>
              <span className="font-mono text-luxury-dark font-bold text-sm">
                {savedLots.reduce((sum, item) => sum + item.carat, 0).toFixed(2)} Carats
              </span>
            </div>
            <a href="/inquire" onClick={() => setIsDrawerOpen(false)} className="block">
              <button className="w-full py-3.5 bg-luxury-dark text-luxury-white hover:bg-luxury-gold text-[10px] font-bold tracking-widest uppercase transition-colors duration-500 flex items-center justify-center space-x-2 cursor-pointer shadow-xs">
                <span>Forward Vault Manifest to Trading Desk</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </a>
          </div>
        )}
      </div>
    </>
  );
}