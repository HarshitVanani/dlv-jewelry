'use client';

import React, { useState } from 'react';

const SHAPES = [
  { name: 'Round Brilliant', ratio: '1.00', description: 'Maximum fire and brilliance' },
  { name: 'Oval Elegance', ratio: '1.35', description: 'Elongated classic silhouette' },
  { name: 'Emerald Cut', ratio: '1.40', description: 'Hall-of-mirrors step cuts' },
  { name: 'Princess Cut', ratio: '1.01', description: 'Contemporary sharp geometric lines' },
  { name: 'Pear Shape', ratio: '1.45', description: 'Graceful teardrop configuration' },
  { name: 'Radiant Cut', ratio: '1.15', description: 'Deeply faceted vibrant brilliance' },
];

export default function DiamondShowcase() {
  const [activeShape, setActiveShape] = useState(0);
  const [carat, setCarat] = useState(1.5);

  // Dynamic sizing calculations to map the Carat slider directly to visual scale dimensions
  const baseSize = 90; 
  const computedScale = baseSize + (carat * 12);

  // Helper logic to return perfect crystal geometries for the diamond simulation layer
  const getShapeStyles = (name: string) => {
    switch (name) {
      case 'Round Brilliant':
        return { borderRadius: '50%' };
      case 'Oval Elegance':
        return { borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%' };
      case 'Emerald Cut':
        // Hexagonal outline simulation mimicking an emerald step-cut corner facet profile
        return { clipPath: 'polygon(20% 0%, 80% 0%, 100% 15%, 100% 85%, 80% 100%, 20% 100%, 0% 85%, 0% 15%)' };
      case 'Radiant Cut':
        // Tight beveled corner edge clips creating the classic radiant crop boundary
        return { clipPath: 'polygon(10% 0%, 90% 0%, 100% 10%, 100% 90%, 90% 100%, 10% 100%, 0% 90%, 0% 10%)' };
      case 'Pear Shape':
        return { borderRadius: '50% 50% 50% 50% / 100% 100% 20% 20%', transform: 'rotate(180deg)' };
      case 'Princess Cut':
      default:
        return { borderRadius: '0px' }; // Absolute sharp 90-degree square edges
    }
  };

  return (
    <section className="bg-luxury-alabaster text-luxury-dark py-24 px-6 border-t border-luxury-platinum">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center space-y-3 mb-16">
          <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">Engineering Brilliance</p>
          <h2 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-luxury-dark">The Cultivation Geometry</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
        </div>

        {/* 2-Column Core Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Premium Facet Explorer Display */}
          <div className="lg:col-span-7 bg-luxury-white border border-luxury-platinum p-12 relative flex flex-col justify-between min-h-[500px] shadow-sm">
            <div className="absolute top-4 right-6 text-[9px] tracking-widest text-neutral-400 font-mono font-semibold">
              SPECIFICATION MODULE // v2.0
            </div>
            
            {/* Dynamic Luxurious Gemstone Representation */}
            <div className="flex-1 flex flex-col items-center justify-center space-y-8 py-8">
              <div className="relative flex items-center justify-center" style={{ width: '220px', height: '220px' }}>
                
                {/* Outer Ambient Diamond Halo Glow */}
                <div 
                  className="absolute border border-luxury-gold/20 rotate-45 transition-all duration-750 ease-out animate-[spin_40s_linear_infinite]"
                  style={{ width: `${computedScale + 40}px`, height: `${computedScale + 40}px` }}
                />

                {/* Inner Facet Lines Container */}
                <div 
                  className="absolute border border-neutral-300 transition-all duration-500 ease-out flex items-center justify-center animate-[spin_25s_linear_infinite]"
                  style={{ width: `${computedScale + 15}px`, height: `${computedScale + 15}px` }}
                >
                  <div className="w-full h-full border-t border-b border-neutral-200/60 rotate-90" />
                  <div className="w-full h-full border-t border-b border-neutral-200/60 rotate-45" />
                </div>

                {/* Core Cut Vector Object - Changes geometric path shapes instantly based on target index */}
                <div 
                  className="bg-gradient-to-tr from-luxury-platinum via-luxury-white to-luxury-goldLight/30 border-2 border-luxury-gold shadow-lg transition-all duration-500 ease-out flex items-center justify-center"
                  style={{ 
                    width: `${computedScale}px`, 
                    height: SHAPES[activeShape].name === 'Oval Elegance' || SHAPES[activeShape].name === 'Emerald Cut' || SHAPES[activeShape].name === 'Pear Shape'
                      ? `${computedScale * 1.35}px` 
                      : `${computedScale}px`,
                    ...getShapeStyles(SHAPES[activeShape].name)
                  }}
                >
                  {/* Internal Reflection Core Accent */}
                  <div className="w-4 h-4 bg-luxury-white/80 rotate-45 blur-[1px]" />
                </div>
              </div>
              
              <div className="text-center space-y-1">
                <h3 className="text-2xl tracking-wider font-light text-luxury-dark font-serif">{SHAPES[activeShape].name}</h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto font-light">{SHAPES[activeShape].description}</p>
              </div>
            </div>

            {/* Quick Metrics Overlay */}
            <div className="grid grid-cols-3 border-t border-luxury-platinum pt-6 text-center text-xs tracking-widest text-neutral-500">
              <div>
                <span className="block text-[9px] text-neutral-400 mb-1 font-bold uppercase">Target Mass</span>
                <span className="text-luxury-dark font-medium font-mono text-sm">{carat.toFixed(2)} CT</span>
              </div>
              <div>
                <span className="block text-[9px] text-neutral-400 mb-1 font-bold uppercase">Physical Ratio</span>
                <span className="text-luxury-dark font-medium font-mono text-sm">{SHAPES[activeShape].ratio}</span>
              </div>
              <div>
                <span className="block text-[9px] text-neutral-400 mb-1 font-bold uppercase">Purity Standard</span>
                <span className="text-luxury-gold font-bold text-sm">CVD TYPE IIA</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interaction Controls */}
          <div className="lg:col-span-5 space-y-8 pl-0 lg:pl-4">
            <div className="space-y-3">
              <h4 className="text-xs tracking-widest text-neutral-500 uppercase font-bold">1. Select Diamond Geometry</h4>
              <p className="text-xs text-neutral-400 leading-relaxed font-light">Choose a signature calibrated silhouette manufactured inside our high-tech Surat facilities.</p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {SHAPES.map((shape, index) => (
                  <button
                    key={shape.name}
                    onClick={() => setActiveShape(index)}
                    suppressHydrationWarning
                    className={`p-4 text-left text-xs tracking-wider transition-all duration-300 rounded-none border font-bold cursor-pointer ${
                      activeShape === index 
                        ? 'border-luxury-gold bg-luxury-dark text-luxury-white shadow-sm' 
                        : 'border-neutral-300 bg-luxury-white text-luxury-dark hover:border-luxury-gold'
                    }`}
                  >
                    {shape.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Carat Weight Slider Component */}
            <div className="space-y-4 pt-4">
              <div className="flex justify-between text-xs tracking-widest uppercase">
                <span className="text-neutral-500 font-bold">2. Mass Scale Parameter</span>
                <span className="text-luxury-gold font-mono font-bold text-sm">{carat.toFixed(2)} Carats</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5.0"
                step="0.1"
                value={carat}
                onChange={(e) => setCarat(parseFloat(e.target.value))}
                className="w-full accent-luxury-gold bg-neutral-200 cursor-pointer h-1"
              />
              <div className="flex justify-between text-[11px] text-neutral-600 font-mono font-bold mt-1">
                <span>0.50 CT</span>
                <span>2.75 CT</span>
                <span>5.00 CT</span>
              </div>
            </div>

            {/* Action Call to Estimate */}
            <div className="pt-4">
              <button 
                suppressHydrationWarning
                className="w-full py-4 bg-luxury-dark text-luxury-white text-xs tracking-[0.25em] uppercase hover:bg-luxury-gold transition-all duration-500 rounded-none font-bold shadow-md cursor-pointer"
              >
                Request Parcel Sieve & Pricing Data
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}