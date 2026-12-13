'use client';

import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, HelpCircle, Sparkles, Gem, Layers, ChevronDown } from 'lucide-react';

export default function EducationPage() {
  // Define our features layout object first to extract its keys for strict typing
  const facetFeatures = {
    atomic: {
      title: "Crystalline Carbon Core",
      desc: "Exactly like natural mined gems, these stones feature carbon atoms arranged in a tight, cubic crystal lattice pattern. It is this identical molecular layout that grants them supreme mineral hardness."
    },
    optical: {
      title: "Sovereign Fire Dispersion",
      desc: "The refraction index matches perfectly. When light passes through, it splits and bounces with the exact same speed and brilliance, producing true luxury fire flashes."
    },
    growth: {
      title: "Seed Layer Growth Lineages",
      desc: "Grown using pure plasma deposition, the atoms stack seamlessly layer-by-layer. The structural integrity is flawless, clean, and highly pure through to the raw outer crust."
    }
  };

  // Strictly type the active facet feature state to prevent any TS key index warnings
  const [activeFacetFeature, setActiveFacetFeature] = useState<keyof typeof facetFeatures>('atomic');
  
  // Accordion active index state for myth buster segment
  const [activeMythIndex, setActiveMythIndex] = useState<number | null>(null);

  const toggleMyth = (index: number) => {
    setActiveMythIndex(activeMythIndex === index ? null : index);
  };

  const diamondMyths = [
    {
      q: "Do lab-grown diamonds fade, change color, or cloud over time?",
      a: "Absolutely not. Because they are 100% pure crystalline carbon, their structural parameters are permanently locked. They will never alter color, turn cloudy, or fade over millions of years."
    },
    {
      q: "Can a professional jeweler distinguish them by looking at them?",
      a: "No. To the naked eye, loupe magnifier, or traditional diamond thermal testing pens, they register identically. Specialized laboratory machines are required to analyze growth patterns."
    },
    {
      q: "Are they just high-grade diamond simulants like Cubic Zirconia?",
      a: "No, Cubic Zirconia and Moissanite are completely different minerals with distinct chemical properties. Lab-grown diamonds are actual pure carbon diamonds, not lookalikes."
    }
  ];

  return (
    <main className="bg-luxury-alabaster min-h-screen text-luxury-dark pt-32 pb-24 px-6">
      <div className="max-w-6xl mx-auto space-y-20">
        
        {/* Elite Masterclass Header */}
        <div className="text-center space-y-4 border-b border-luxury-platinum pb-12">
          <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">The Knowledge Atelier</p>
          <h1 className="text-4xl md:text-6xl font-serif font-extralight tracking-wide text-luxury-dark">
            Demystifying The <br />
            <span className="font-light text-neutral-400 italic font-sans text-2xl md:text-4xl">Lab-Grown Diamond Revolution</span>
          </h1>
          <p className="text-xs text-neutral-500 font-light max-w-xl mx-auto leading-relaxed pt-2">
            Luxury doesn&apos;t require complex industry jargon. Learn how engineering matches nature&apos;s brilliant structural blueprint in the simplest terms.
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
              <strong className="text-luxury-dark font-semibold">Think of it like ice:</strong> If you take water and freeze it in nature during winter, it&apos;s real ice. If you take that exact same water and freeze it inside a high-tech refrigerator, it is still <strong className="text-luxury-dark font-semibold">100% real ice</strong>. 
            </p>
            <p>
              Lab-grown diamonds are exactly like that. They possess the exact same physical structure, identical optical chemical atom layout, and matching fire brilliance as stones mined from the earth. Not even a master retail jeweler can tell the difference without highly advanced multi-million dollar laboratory machinery.
            </p>
          </div>
        </div>

        {/* Section 2: Interactive Anatomy Interactive Component */}
        <div className="space-y-8">
          <div className="space-y-2">
            <p className="text-[9px] tracking-[0.3em] text-luxury-gold uppercase font-bold">Structural Intelligence</p>
            <h3 className="text-2xl font-serif font-light text-luxury-dark">Interactive Micro-Anatomy Layout</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 bg-luxury-white border border-luxury-platinum p-6 shadow-3xs items-center">
            {/* Control Interactive Pillar Tabs */}
            <div className="md:col-span-4 flex flex-col space-y-3">
              <button
                type="button"
                onClick={() => setActiveFacetFeature('atomic')}
                className={`p-4 text-left border rounded-none transition-all cursor-pointer ${
                  activeFacetFeature === 'atomic' 
                    ? 'border-luxury-gold bg-luxury-dark text-luxury-white' 
                    : 'border-neutral-200 bg-luxury-alabaster hover:border-luxury-gold text-neutral-600'
                }`}
              >
                <div className="text-[10px] tracking-wider uppercase font-bold font-mono">01. Molecular Core</div>
              </button>
              <button
                type="button"
                onClick={() => setActiveFacetFeature('optical')}
                className={`p-4 text-left border rounded-none transition-all cursor-pointer ${
                  activeFacetFeature === 'optical' 
                    ? 'border-luxury-gold bg-luxury-dark text-luxury-white' 
                    : 'border-neutral-200 bg-luxury-alabaster hover:border-luxury-gold text-neutral-600'
                }`}
              >
                <div className="text-[10px] tracking-wider uppercase font-bold font-mono">02. Light Refraction</div>
              </button>
              <button
                type="button"
                onClick={() => setActiveFacetFeature('growth')}
                className={`p-4 text-left border rounded-none transition-all cursor-pointer ${
                  activeFacetFeature === 'growth' 
                    ? 'border-luxury-gold bg-luxury-dark text-luxury-white' 
                    : 'border-neutral-200 bg-luxury-alabaster hover:border-luxury-gold text-neutral-600'
                }`}
              >
                <div className="text-[10px] tracking-wider uppercase font-bold font-mono">03. Crystallization</div>
              </button>
            </div>

            {/* Content Display Node Panel */}
            <div className="md:col-span-8 p-6 bg-luxury-alabaster border border-luxury-platinum min-h-[160px] flex flex-col justify-center space-y-3">
              <h4 className="font-serif text-lg text-luxury-dark font-medium">
                {facetFeatures[activeFacetFeature].title}
              </h4>
              <p className="text-xs text-neutral-500 font-light leading-relaxed">
                {facetFeatures[activeFacetFeature].desc}
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Simple Tech Breakdown (MPCVD Process) */}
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
                We take a microscopically thin sliver of a pure pre-existing diamond—called a &quot;diamond seed&quot;—and secure it inside a tightly sealed vacuum growth chamber.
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

        {/* Section 4: The 4Cs Framework Simplification */}
        <div className="space-y-8">
          <div className="space-y-2">
            <p className="text-[9px] tracking-[0.3em] text-luxury-gold uppercase font-bold">Procurement Strategy</p>
            <h3 className="text-2xl font-serif font-light text-luxury-dark">Mastering The 4Cs in Plain Language</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-luxury-white border border-luxury-platinum p-6 flex space-x-4 items-start shadow-3xs">
              <Sparkles className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-luxury-dark">1. Cut (The Sparkle Vector)</h4>
                <p className="text-xs text-neutral-500 font-light leading-relaxed">
                  How well the raw stone block was shaped and polished. A premium grade cut ensures maximum light refraction capability back up to your eyes.
                </p>
              </div>
            </div>

            <div className="bg-luxury-white border border-luxury-platinum p-6 flex space-x-4 items-start shadow-3xs">
              <Layers className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-luxury-dark">2. Clarity (The Glass Purity)</h4>
                <p className="text-xs text-neutral-500 font-light leading-relaxed">
                  Measures the internal presence of microscopic feathers or dark carbon birthmarks. Higher clarity levels equal an unobstructed window pane.
                </p>
              </div>
            </div>

            <div className="bg-luxury-white border border-luxury-platinum p-6 flex space-x-4 items-start shadow-3xs">
              <Gem className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-luxury-dark">3. Color (The Ice Whiteness)</h4>
                <p className="text-xs text-neutral-500 font-light leading-relaxed">
                  Evaluates the presence of subtle yellow or brown body tints. Pristine investment grade diamonds rank as completely icy clear white.
                </p>
              </div>
            </div>

            <div className="bg-luxury-white border border-luxury-platinum p-6 flex space-x-4 items-start shadow-3xs">
              <HelpCircle className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-luxury-dark">4. Carat (The Physical Weight)</h4>
                <p className="text-xs text-neutral-500 font-light leading-relaxed">
                  The actual weight mass of the diamond asset. As the mass value steps up, the visual presence scales prominently on premium jewelry sets.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 5: Accordion Myth Buster Framework */}
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[9px] tracking-[0.3em] text-luxury-gold uppercase font-bold">Fact Verification Desk</p>
            <h3 className="text-2xl font-serif font-light text-luxury-dark">Busting Industry Misconceptions</h3>
          </div>

          <div className="border border-luxury-platinum bg-luxury-white divide-y divide-luxury-platinum shadow-2xs">
            {diamondMyths.map((myth, idx) => (
              <div key={idx} className="w-full">
                <button
                  type="button"
                  onClick={() => toggleMyth(idx)}
                  className="w-full p-5 text-left font-serif font-medium text-sm text-luxury-dark flex items-center justify-between hover:bg-luxury-alabaster cursor-pointer transition-colors"
                >
                  <span>{myth.q}</span>
                  <ChevronDown className={`w-4 h-4 text-luxury-gold transition-transform duration-300 ${activeMythIndex === idx ? 'rotate-180' : ''}`} />
                </button>
                {activeMythIndex === idx && (
                  <div className="p-5 bg-luxury-alabaster/40 text-xs text-neutral-500 font-light leading-relaxed border-t border-luxury-platinum animate-fade-in">
                    {myth.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Section 6: The Sustainable Advantage Table */}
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