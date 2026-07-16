'use client';

import React from 'react';
import { ArrowRight, Globe, Shield, Scale } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-luxury-white text-luxury-dark border-t border-luxury-platinum pt-20 pb-12 px-6 relative overflow-hidden">
      
      {/* Subtle Bottom Gold Aura Shimmer */}
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] bg-luxury-goldLight/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-16">
        
        {/* Top Grid: Brand & Newsletter Signup */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12 border-b border-luxury-platinum">
          
          {/* Brand Identity Cluster */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex flex-col">
              <span className="text-base font-light tracking-[0.25em] text-luxury-dark">DEV LABTECH</span>
              <span className="text-[10px] tracking-[0.45em] text-luxury-gold uppercase font-bold mt-0.5">VENTURE</span>
            </div>
            <p className="text-xs text-neutral-500 max-w-sm font-light leading-relaxed">
              BSE Listed Era-defining creators of sustainable luxury. Engineering premium, ecologically pure lab-grown diamonds for global distribution pipelines.
            </p>
          </div>

          {/* Luxury Newsletter Engagement */}
          <div className="lg:col-span-7 space-y-3">
            <span className="text-[10px] tracking-[0.3em] text-luxury-gold uppercase font-bold block">Market Intelligence Briefs</span>
            <p className="text-xs text-neutral-400 font-light">Subscribe to receive priority B2B inventory allocation announcements and market trend reports.</p>
            
            <div className="relative flex items-center max-w-md pt-2">
              <input
                type="email"
                placeholder="Enter corporate email address..."
                className="w-full bg-luxury-alabaster border border-neutral-300 pl-4 pr-12 py-3 text-xs text-luxury-dark rounded-none focus:outline-none focus:border-luxury-gold transition-colors font-medium"
              />
              <button 
                suppressHydrationWarning
                className="absolute right-0 top-2 bottom-0 px-4 bg-luxury-dark text-luxury-white hover:bg-luxury-gold transition-colors duration-300 flex items-center justify-center cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* Middle Grid: Navigational Links & Trading Desks */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          
          {/* Link Column 1 */}
          <div className="space-y-4">
            <h4 className="font-bold uppercase tracking-widest text-neutral-400 text-[10px]">The Enterprise</h4>
            <div className="flex flex-col space-y-2.5 font-medium text-neutral-600">
              <a href="/#" className="hover:text-luxury-gold transition-colors">Corporate Profile</a>
              <a href="/#" className="hover:text-luxury-gold transition-colors">Technology Infrastructure</a>
              <a href="/#" className="hover:text-luxury-gold transition-colors">Sustainability Metrics</a>
              <a href="/inquire" className="hover:text-luxury-gold transition-colors">Careers at Labtech</a>
            </div>
          </div>

          {/* Link Column 2 */}
          <div className="space-y-4">
            <h4 className="font-bold uppercase tracking-widest text-neutral-400 text-[10px]">Investors Hub</h4>
            <div className="flex flex-col space-y-2.5 font-medium text-neutral-600">
              <a href="/investors" className="hover:text-luxury-gold transition-colors">Financial Announcements</a>
              <a href="/investors" className="hover:text-luxury-gold transition-colors">Shareholding Patterns</a>
              <a href="/investors" className="hover:text-luxury-gold transition-colors">BSE Stock Data</a>
              <a href="/investors" className="hover:text-luxury-gold transition-colors">Corporate Governance</a>
            </div>
          </div>

          {/* Link Column 3 */}
          <div className="space-y-4">
            <h4 className="font-bold uppercase tracking-widest text-neutral-400 text-[10px]">Vault Services</h4>
            <div className="flex flex-col space-y-2.5 font-medium text-neutral-600">
              <a href="/#inventory" className="hover:text-luxury-gold transition-colors">Live B2B Inventory</a>
              <a href="/inquire" className="hover:text-luxury-gold transition-colors">API Connectivity Key</a>
              <a href="/custom-builder" className="hover:text-luxury-gold transition-colors">Calibrated Custom Orders</a>
              <a href="/inquire" className="hover:text-luxury-gold transition-colors">Submit Institutional Inquiry</a>
            </div>
          </div>

          {/* Link Column 4: Global Trading Desk Anchors */}
          <div className="space-y-4">
            <h4 className="font-bold uppercase tracking-widest text-neutral-400 text-[10px]">Global Trading Desks</h4>
            <div className="flex flex-col space-y-2 font-mono text-[11px] text-neutral-500">
              <a href="/inquire" className="hover:text-luxury-gold transition-colors">
                <span className="text-luxury-dark font-sans font-bold block text-[10px] not-italic mb-0.5">Surat (HQ)</span> GMT +5:30
              </a>
              <a href="/inquire" className="hover:text-luxury-gold transition-colors">
                <span className="text-luxury-dark font-sans font-bold block text-[10px] not-italic mb-0.5">Dubai Node</span> GMT +4:00
              </a>
              <a href="/inquire" className="hover:text-luxury-gold transition-colors">
                <span className="text-luxury-dark font-sans font-bold block text-[10px] not-italic mb-0.5">US Logistics</span> GMT -5:00
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Legal Copyright Ribbon */}
        <div className="pt-8 border-t border-luxury-platinum flex flex-col md:flex-row items-center justify-between text-[10px] tracking-wider text-neutral-400 font-medium gap-4">
          
          <div className="flex items-center space-x-2">
            <Globe className="w-3.5 h-3.5 text-luxury-gold" />
            <span>© 2026 Dev Labtech Venture Ltd. All Sovereign Rights Reserved.</span>
          </div>

          <div className="flex space-x-6">
            <a href="/investors" className="hover:text-luxury-dark flex items-center space-x-1"><Shield className="w-3 h-3" /> <span>Privacy Registry</span></a>
            <a href="/investors" className="hover:text-luxury-dark flex items-center space-x-1"><Scale className="w-3 h-3" /> <span>Statutory Disclosures</span></a>
          </div>

        </div>

      </div>
    </footer>
  );
}