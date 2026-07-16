'use client';

import React, { useState } from 'react';
import { ShieldCheck, Award, Gem, Hammer, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';

const BUILD_STEPS = ['01. Geometry Select', '02. Carat & Clarity', '03. Band Setting', '04. Review Specification'];

const GEOMETRIES = [
  { name: 'Round Brilliant', ratio: '1.00', icon: '○' },
  { name: 'Princess Cut', ratio: '1.01', icon: '□' },
  { name: 'Oval Elegance', ratio: '1.35', icon: '⬭' },
  { name: 'Radiant Cut', ratio: '1.15', icon: '✧' }
];

const CLARITIES = ['VVS1', 'VVS2', 'VS1', 'VS2'];
const METALS = [
  { name: 'Pure Platinum 950', tone: 'border-neutral-300 bg-neutral-100' },
  { name: '18K Artisan Yellow Gold', tone: 'border-amber-400 bg-amber-50/50' },
  { name: '18K Midnight Rose Gold', tone: 'border-orange-300 bg-orange-50/50' }
];

export default function CustomBuilderPage() {
  const [currentStep, setCurrentStep] = useState(0);
  
  // Custom Configuration State Shell
  const [selectedShape, setSelectedShape] = useState('Round Brilliant');
  const [caratWeight, setCaratWeight] = useState(1.50);
  const [selectedClarity, setSelectedClarity] = useState('VVS1');
  const [selectedMetal, setSelectedMetal] = useState('Pure Platinum 950');

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, BUILD_STEPS.length - 1));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0));

  return (
    <main className="bg-luxury-alabaster min-h-screen text-luxury-dark pt-32 pb-24 px-6">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Header Block */}
        <div className="text-center space-y-3">
          <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">The Bespoke Atelier</p>
          <h1 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-luxury-dark">Custom Conception Engine</h1>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
        </div>

        {/* Top Progress Visualizer Indicator */}
        <div className="flex justify-between items-center border-b border-luxury-platinum pb-6 text-[10px] tracking-wider uppercase font-bold text-neutral-400">
          {BUILD_STEPS.map((step, idx) => (
            <span key={step} className={idx === currentStep ? 'text-luxury-gold' : idx < currentStep ? 'text-luxury-dark font-medium' : ''}>
              {step}
            </span>
          ))}
        </div>

        {/* Core Wizard Multi-Step Container Box */}
        <div className="bg-luxury-white border border-luxury-platinum p-8 md:p-12 shadow-sm min-h-[400px] flex flex-col justify-between">
          
          {/* STEP 1: SHAPE GEOMETRY */}
          {currentStep === 0 && (
            <div className="space-y-6">
              <h3 className="text-xl font-serif font-light text-luxury-dark tracking-wide flex items-center gap-2"><Gem className="w-5 h-5 text-luxury-gold stroke-[1.5]" /> Select Your Solitaire Geometry</h3>
              <p className="text-xs text-neutral-400 font-light leading-relaxed">Choose the foundational outline cut silhouette for your lab-grown CVD centerpiece allocation.</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                {GEOMETRIES.map((g) => (
                  <button
                    key={g.name}
                    onClick={() => setSelectedShape(g.name)}
                    suppressHydrationWarning
                    className={`p-6 flex flex-col items-center justify-center border text-center transition-all duration-300 rounded-none cursor-pointer ${
                      selectedShape === g.name ? 'border-luxury-gold bg-luxury-dark text-luxury-white' : 'border-neutral-200 bg-luxury-white text-luxury-dark hover:border-luxury-gold'
                    }`}
                  >
                    <span className="text-2xl mb-2 font-mono">{g.icon}</span>
                    <span className="text-[11px] font-bold tracking-wide uppercase">{g.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: CARAT MASS & CLARITY GRADINGS */}
          {currentStep === 1 && (
            <div className="space-y-8">
              <h3 className="text-xl font-serif font-light text-luxury-dark tracking-wide flex items-center gap-2"><Award className="w-5 h-5 text-luxury-gold stroke-[1.5]" /> Define Mass & Purity Matrix</h3>
              
              {/* Carat Slider */}
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold tracking-wider uppercase">
                  <span className="text-neutral-500">Target Carat Mass</span>
                  <span className="text-luxury-gold font-mono text-sm">{caratWeight.toFixed(2)} CT</span>
                </div>
                <input
                  type="range" min="0.5" max="5.0" step="0.05" value={caratWeight}
                  onChange={(e) => setCaratWeight(parseFloat(e.target.value))}
                  className="w-full accent-luxury-gold bg-neutral-200 h-1 cursor-pointer"
                />
              </div>

              {/* Clarity Select Buttons */}
              <div className="space-y-3 pt-2">
                <span className="text-xs font-bold tracking-wider uppercase text-neutral-500 block">Clarity Selection Pillar</span>
                <div className="grid grid-cols-4 gap-3">
                  {CLARITIES.map((c) => (
                    <button
                      key={c} onClick={() => setSelectedClarity(c)} suppressHydrationWarning
                      className={`py-3.5 border text-xs font-mono font-bold transition-all duration-300 rounded-none cursor-pointer ${
                        selectedClarity === c ? 'border-luxury-gold bg-luxury-dark text-luxury-white' : 'border-neutral-200 bg-luxury-white text-neutral-600 hover:border-luxury-gold'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: BAND SETTING PRECIOUS METALS */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h3 className="text-xl font-serif font-light text-luxury-dark tracking-wide flex items-center gap-2"><Hammer className="w-5 h-5 text-luxury-gold stroke-[1.5]" /> Select Precious Metal Setting</h3>
              <p className="text-xs text-neutral-400 font-light leading-relaxed">Choose the high-purity luxury structural baseline mounting framework for the stone.</p>
              <div className="flex flex-col space-y-3 pt-4">
                {METALS.map((m) => (
                  <button
                    key={m.name} onClick={() => setSelectedMetal(m.name)} suppressHydrationWarning
                    className={`p-4 border text-left flex items-center justify-between transition-all duration-300 rounded-none cursor-pointer ${
                      selectedMetal === m.name ? 'border-luxury-gold bg-luxury-dark text-luxury-white' : 'border-neutral-200 bg-luxury-white text-luxury-dark hover:border-luxury-gold'
                    }`}
                  >
                    <span className="text-xs font-bold tracking-wider uppercase">{m.name}</span>
                    <div className={`w-4 h-4 rounded-full border ${m.tone}`} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW MANIFEST */}
          {currentStep === 3 && (
            <div className="space-y-6 text-center py-4">
              <div className="flex justify-center text-luxury-gold"><CheckCircle2 className="w-12 h-12 stroke-[1.2] animate-pulse" /></div>
              <h3 className="text-2xl font-serif font-light text-luxury-dark tracking-wide">Bespoke Blueprint Complete</h3>
              
              <div className="max-w-md mx-auto bg-luxury-alabaster border border-luxury-platinum p-6 text-left space-y-3 text-xs font-medium">
                <div className="flex justify-between border-b border-luxury-platinum pb-2">
                  <span className="text-neutral-400 font-bold uppercase tracking-wider">Geometry Shape</span>
                  <span className="text-luxury-dark font-bold">{selectedShape}</span>
                </div>
                <div className="flex justify-between border-b border-luxury-platinum pb-2">
                  <span className="text-neutral-400 font-bold uppercase tracking-wider">Total Mass Weight</span>
                  <span className="text-luxury-dark font-mono font-bold">{caratWeight.toFixed(2)} Carats</span>
                </div>
                <div className="flex justify-between border-b border-luxury-platinum pb-2">
                  <span className="text-neutral-400 font-bold uppercase tracking-wider">Clarity Grading</span>
                  <span className="text-luxury-gold font-bold">{selectedClarity} Grade</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-400 font-bold uppercase tracking-wider">Metal Setting</span>
                  <span className="text-luxury-dark font-bold">{selectedMetal}</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Controls Action Matrix */}
          <div className="flex justify-between pt-8 border-t border-luxury-platinum mt-8">
            <button
              onClick={prevStep} disabled={currentStep === 0} suppressHydrationWarning
              className={`px-5 py-3 border text-[10px] tracking-widest uppercase font-bold flex items-center space-x-2 transition-colors rounded-none ${
                currentStep === 0 ? 'border-neutral-200 text-neutral-300 cursor-not-allowed' : 'border-neutral-300 text-luxury-dark hover:border-luxury-gold hover:bg-luxury-alabaster cursor-pointer'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> <span>Previous Stage</span>
            </button>
            
            <button
              onClick={currentStep === BUILD_STEPS.length - 1 ? () => alert('Bespoke Specification Dispatched to Surat Plant Hub.') : nextStep}
              suppressHydrationWarning
              className="px-6 py-3 bg-luxury-dark text-luxury-white hover:bg-luxury-gold font-bold text-[10px] tracking-widest uppercase flex items-center space-x-2 transition-colors duration-500 rounded-none cursor-pointer shadow-xs"
            >
              <span>{currentStep === BUILD_STEPS.length - 1 ? 'Dispatch Specification' : 'Advance Layout'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

        {/* Dynamic Certification Sub-Shield Label */}
        <div className="flex items-center justify-center space-x-2 text-neutral-400 text-[10px] tracking-widest uppercase font-semibold">
          <ShieldCheck className="w-4 h-4 text-luxury-gold" />
          <span>All selected specifications fully optimized for custom engineering</span>
        </div>

      </div>
    </main>
  );
}