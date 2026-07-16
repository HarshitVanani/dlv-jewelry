'use client';

import React from 'react';
import { Sparkles, Atom, ShieldCheck, HelpCircle, ArrowRight } from 'lucide-react';

export default function EducationPage() {
  return (
    <main className="bg-luxury-alabaster min-h-screen text-luxury-dark pt-32 pb-24 px-6">
      <div className="max-w-6xl mx-auto space-y-16">
        
        {/* Elite Masterclass Header */}
        <div className="text-center space-y-4 border-b border-luxury-platinum pb-12">
          <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">The Knowledge Atelier</p>
          <h1 className="text-4xl md:text-6xl font-serif font-extralight tracking-wide text-luxury-dark">
            Demystifying The <br />
            <span className="font-light text-neutral-400 italic font-sans text-2xl md:text-4xl">Lab-Grown Diamond Revolution</span>
          </h1>
          <p className="text-xs text-neutral-500 font-light max-w-xl mx-auto leading-relaxed pt-2">
            Luxury doesn't require complex industry jargon. Learn how engineering matches nature's brilliant structural blueprint in the simplest terms.
          </p>
        </div>

        {/* Section 1: The Core Question (100% Real Concept) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-luxury-white border border-luxury-platinum p-8 md:p-12 shadow-2xs">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center space-x-2 text-luxury-gold">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[10px] tracking-widest uppercase font-bold">The Verdict</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-serif font-light text-luxury-dark">Are They Real Diamonds?</h2>
            <p className="text-xs text-neutral-400 font-mono tracking-wider uppercase font-bold pt-1">
              Federal Trade Commission Status: 100% Authentic
            </p>
          </div>
          <div className="lg:col-span-7 text-xs text-neutral-600 font-light leading-relaxed space-y-4 border-l border-luxury-platinum pl-0 lg:pl-8">
            <p>
              <strong className="text-luxury-dark font-semibold">Think of it like ice:</strong> If you take water and freeze it in nature during winter, it’s real ice. If you take that exact same water and freeze it inside a high-tech refrigerator, it is still <strong className="text-luxury-dark font-semibold">100% real ice</strong>. 
            </p>
            <p>
              Lab-grown diamonds are exactly like that. They possess the exact same physical structure, identical optical chemical atom layout, and matching fire brilliance as stones mined from the earth. Not even a master retail jeweler can tell the difference without highly advanced multi-million dollar laboratory machinery.
            </p>
          </div>
        </div>

        {/* Section 2: Simple Tech Breakdown (MPCVD Process) */}
        <div className="space-y-8">
          <div className="space-y-2">
            <p className="text-[9px] tracking-[0.3em] text-luxury-gold uppercase font-bold">The Laboratory Blueprint</p>
            <h3 className="text-2xl font-serif font-light text-luxury-dark">How We Grow Brilliance (CVD Explained Simply)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Step 1 */}
            <div className="bg-luxury-white border border-luxury-platinum p-6 space-y-4 shadow-3xs">
              <div className="w-8 h-8 rounded-none bg-luxury-dark text-luxury-gold flex items-center justify-center font-mono text-xs font-bold">
                01
              </div>
              <h4 className="font-serif font-medium text-sm text-luxury-dark tracking-wide">Planting the Seed</h4>
              <p className="text-xs text-neutral-500 font-light leading-relaxed">
                We take a microscopically thin sliver of a pure pre-existing diamond—called a "diamond seed"—and secure it inside a tightly sealed vacuum growth chamber.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-luxury-white border border-luxury-platinum p-6 space-y-4 shadow-3xs">
              <div className="w-8 h-8 rounded-none bg-luxury-dark text-luxury-gold flex items-center justify-center font-mono text-xs font-bold">
                02
              </div>
              <h4 className="font-serif font-medium text-sm text-luxury-dark tracking-wide">The Plasma Rain</h4>
              <p className="text-xs text-neutral-500 font-light leading-relaxed">
                We pump pure carbon-rich gas into the vault and superheat it using high-intensity microwave waves. The gas converts into a glowing, brilliant energy plasma.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-luxury-white border border-luxury-platinum p-6 space-y-4 shadow-3xs">
              <div className="w-8 h-8 rounded-none bg-luxury-dark text-luxury-gold flex items-center justify-center font-mono text-xs font-bold">
                03
              </div>
              <h4 className="font-serif font-medium text-sm text-luxury-dark tracking-wide">Atom Crystallization</h4>
              <p className="text-xs text-neutral-500 font-light leading-relaxed">
                Pure carbon atoms rainfall onto the diamond seed, binding to its layout layer-by-layer. Over a few weeks, it perfectly grows into a large, raw diamond block.
              </p>
            </div>

          </div>
        </div>

        {/* Section 3: The Sustainable Advantage Table */}
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[9px] tracking-[0.3em] text-luxury-gold uppercase font-bold">Strategic Comparison Matrix</p>
            <h3 className="text-2xl font-serif font-light text-luxury-dark">The Modern Conscious Choice</h3>
          </div>

          <div className="overflow-x-auto border border-luxury-platinum bg-luxury-white shadow-2xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-luxury-dark text-luxury-white font-bold tracking-widest uppercase text-[9px] border-b border-luxury-platinum">
                  <th className="p-4 pl-6">Diamond Asset Metric</th>
                  <th className="p-4">Lab-Grown Pillars</th>
                  <th className="p-4 pr-6">Traditional Mined Stones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-platinum font-medium text-neutral-600">
                <tr>
                  <td className="p-4 pl-6 text-luxury-dark font-bold">Chemical Composition</td>
                  <td className="p-4 text-luxury-gold">100% Pure Carbon Crystal</td>
                  <td className="p-4">100% Pure Carbon Crystal</td>
                </tr>
                <tr>
                  <td className="p-4 pl-6 text-luxury-dark font-bold">Optical Brilliance (Sparkle)</td>
                  <td className="p-4 text-luxury-gold">Identical Light Dispersion</td>
                  <td className="p-4">Identical Light Dispersion</td>
                </tr>
                <tr>
                  <td className="p-4 pl-6 text-luxury-dark font-bold">Ecological Footprint</td>
                  <td className="p-4 text-emerald-600 font-bold">Minimal Energy Surface Footprint</td>
                  <td className="p-4">Massive Soil Displacement & Excavation</td>
                </tr>
                <tr>
                  <td className="p-4 pl-6 text-luxury-dark font-bold">Sovereign Origin Security</td>
                  <td className="p-4 text-emerald-600 font-bold">100% Trackable & Conflict-Free</td>
                  <td className="p-4">Complex Global Tracking Vulnerabilities</td>
                </tr>
                <tr>
                  <td className="p-4 pl-6 text-luxury-dark font-bold">B2B Purchasing Capital Value</td>
                  <td className="p-4 text-luxury-gold font-bold">Fractions of the Cost (High Margin)</td>
                  <td className="p-4">Inflated Artificial Supply Scarcity Pricing</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Gateway Call to Action */}
        <div className="border border-luxury-gold/30 bg-luxury-white p-8 text-center space-y-4 shadow-sm">
          <h4 className="font-serif text-lg text-luxury-dark font-light">Ready to Explore Certified, Pure Allocations?</h4>
          <p className="text-xs text-neutral-400 font-light max-w-md mx-auto">
            Now that you know the framework, check out our live real-time wholesale bourse vault inventories.
          </p>
          <div className="pt-2">
            <a href="/#inventory">
              <button className="px-6 py-2.5 bg-luxury-dark text-luxury-white hover:bg-luxury-gold text-[10px] font-bold tracking-widest uppercase transition-colors duration-500 rounded-none inline-flex items-center space-x-2 cursor-pointer">
                <span>Browse Live B2B Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </a>
          </div>
        </div>

      </div>
    </main>
  );
}