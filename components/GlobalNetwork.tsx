'use client';

import React, { useState } from 'react';
import { MapPin, Building2, ShieldCheck, ArrowUpRight } from 'lucide-react';

const LOCATIONS = [
  {
    city: 'Surat, India',
    facility: 'Surat Diamond Bourse',
    details: 'Spine 232, 2nd Floor, Dream City, Khajod',
    type: 'Global Corporate HQ',
    coordinates: '21.1702° N, 72.8311° E',
    status: 'Operational'
  },
  {
    city: 'Bhavnagar, India',
    facility: 'Primary Manufacturing Plant',
    details: 'Pattani Plaza, Dairy Road, Near Nilambaug Circle',
    type: 'CVD Growth & Laser Tech',
    coordinates: '21.7645° N, 72.1519° E',
    status: 'Operational'
  },
  {
    city: 'Mumbai, India',
    facility: 'Trading & Clearance Hub',
    details: 'Green Woods, Andheri Kurla Road, Chakala',
    type: 'Domestic Bourse Desk',
    coordinates: '19.0760° N, 72.8777° E',
    status: 'Operational'
  },
  {
    city: 'Dubai, U.A.E',
    facility: 'Dev Labtech Trading FZCO',
    details: 'Jumeirah Lakes Towers',
    type: 'International Vault & Trading',
    coordinates: '25.2048° N, 55.2708° E',
    status: 'Active Node'
  },
  {
    city: 'Delaware, U.S.A',
    facility: 'Dev Labtech Venture Inc.',
    details: 'Coastal Highway, Lewes',
    type: 'North American Supply Logistics',
    coordinates: '38.7746° N, 75.1393° W',
    status: 'Active Node'
  }
];

export default function GlobalNetwork() {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <section className="bg-luxury-white text-luxury-dark py-28 px-6 relative overflow-hidden border-t border-luxury-platinum">
      {/* Soft Premium Champagne Radial Backdrop Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-luxury-goldLight/15 rounded-full blur-[140px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 border-b border-luxury-platinum pb-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <span className="h-[1px] w-8 bg-luxury-gold"></span>
              <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">Global Infrastructure</p>
            </div>
            <h2 className="text-4xl md:text-6xl font-serif font-extralight tracking-wide leading-tight text-luxury-dark">
              A Sovereign Network <br />
              <span className="font-light text-neutral-400 italic font-sans text-3xl md:text-5xl">of Diamond Technology</span>
            </h2>
          </div>
          <p className="text-xs text-neutral-500 max-w-sm font-light leading-relaxed mt-4 md:mt-0 border-l border-luxury-gold/30 pl-4">
            Five highly integrated structural epicenters spanning three countries, driving the supply chain of premium lab-grown diamond material globally.
          </p>
        </div>

        {/* Master Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* LEFT: Premium Navigation Stream */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-3">
            <div className="space-y-3">
              <p className="text-[9px] tracking-widest text-neutral-400 uppercase font-mono mb-4 font-semibold">Select Operations Sector // </p>
              {LOCATIONS.map((loc, index) => (
                <button
                  key={loc.city}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`w-full p-5 text-left transition-all duration-500 relative flex items-center justify-between group rounded-none border ${
                    activeIndex === index
                      ? 'border-luxury-gold bg-luxury-alabaster shadow-sm'
                      : 'border-neutral-200/60 bg-transparent hover:border-neutral-400'
                  }`}
                >
                  {/* Active Indicator Vertical Gold Accent Line */}
                  <div className={`absolute left-0 top-0 h-full w-[3px] transition-all duration-500 ${
                    activeIndex === index ? 'bg-luxury-gold scale-y-100' : 'bg-transparent scale-y-0'
                  }`} />
                  
                  <div className="space-y-1 pl-2">
                    <p className={`text-[10px] font-mono transition-colors duration-300 ${activeIndex === index ? 'text-luxury-gold font-bold' : 'text-neutral-400'}`}>
                      0{index + 1} . {loc.status}
                    </p>
                    <h3 className="text-lg font-serif font-light tracking-wide text-luxury-dark group-hover:translate-x-1 transition-transform duration-300">
                      {loc.city}
                    </h3>
                  </div>

                  <ArrowUpRight className={`w-4 h-4 transition-all duration-500 ${
                    activeIndex === index ? 'text-luxury-gold opacity-100 translate-x-0' : 'text-neutral-300 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'
                  }`} />
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: High-End Showroom Panel Dashboard */}
          <div className="lg:col-span-7 bg-luxury-alabaster border border-luxury-platinum p-8 md:p-12 relative flex flex-col justify-between shadow-xs overflow-hidden group">
            
            {/* Ambient gold inner shimmers */}
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-luxury-goldLight/20 rounded-full blur-3xl pointer-events-none" />
            
            {/* Top Coordinate Display Matrix */}
            <div className="flex justify-between items-start border-b border-luxury-platinum pb-6">
              <div className="space-y-1">
                <span className="text-[9px] font-mono tracking-widest text-neutral-400 block font-semibold">COORDINATES MATRIX</span>
                <span className="text-xs font-mono text-luxury-dark tracking-wider bg-luxury-platinum px-2 py-0.5 border border-neutral-200">
                  {LOCATIONS[activeIndex].coordinates}
                </span>
              </div>
              <div className="flex items-center space-x-1 text-luxury-gold bg-luxury-goldLight/20 px-2.5 py-1 border border-luxury-gold/20 text-[10px] tracking-widest uppercase font-mono font-bold">
                <span className="w-1.5 h-1.5 bg-luxury-gold rounded-full animate-ping mr-1"></span>
                Secure Network Uplink
              </div>
            </div>

            {/* Core Center Display Details */}
            <div className="my-10 space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] tracking-[0.25em] text-luxury-gold uppercase font-bold">Facility Vector</span>
                <h4 className="text-2xl md:text-3xl font-serif font-light text-luxury-dark leading-snug">
                  {LOCATIONS[activeIndex].facility}
                </h4>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] tracking-[0.25em] text-neutral-400 uppercase font-semibold">Strategic Operations Division</span>
                <p className="text-sm text-neutral-600 font-light tracking-wide">
                  {LOCATIONS[activeIndex].type}
                </p>
              </div>
            </div>

            {/* Bottom Registry Details */}
            <div className="border-t border-luxury-platinum pt-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-8 flex items-start space-x-3">
                <Building2 className="w-4 h-4 text-luxury-gold mt-0.5 flex-shrink-0" />
                <p className="text-xs text-neutral-600 font-light leading-relaxed">
                  <span className="text-neutral-400 block text-[9px] uppercase tracking-wider font-mono font-semibold">Verified Address Registry</span>
                  {LOCATIONS[activeIndex].details}
                </p>
              </div>
              <div className="md:col-span-4 flex justify-end">
                <div className="flex items-center space-x-2 text-neutral-500 border border-neutral-200 bg-luxury-white px-3 py-2 text-[10px] tracking-wider uppercase font-medium shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-luxury-gold" />
                  <span>BSE Standard</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}