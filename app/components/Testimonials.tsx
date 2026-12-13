'use client';

import React from 'react';
import { Star, Quote, Award } from 'lucide-react';

const METRICS = [
  { label: 'Purity & Grading', score: '98%', detail: 'GIA & IGI Verified' },
  { label: 'B2B Value Metric', score: '94%', detail: 'Direct-from-Source' },
  { label: 'Parcel Precision', score: '96%', detail: 'Sieve Calibrated' },
];

const REVIEWS = [
  {
    quote: "The diamond chains and solitaire rings are uniquely designed and catch the light perfectly. The direct manufacturing pricing makes this a complete haven for contemporary jewelers looking for consistent luxury.",
    author: "Gopal Krishna",
    designation: "Fine Jewelry Retailer"
  },
  {
    quote: "If you are looking for loose stones with exceptional calibration and cut precision, look no further. From delicate minimalist parcels to bold custom solitaires, their CVD tech provides total engineering peace of mind.",
    author: "Rashmi Kumari",
    designation: "B2B Procurement Director"
  },
  {
    quote: "I recently purchased a custom layout batch for my flagship store storefront showroom, and the clarity is unmatched. The designs are clean, modern, and perfectly suited for daily luxury wear.",
    author: "Sandeep Gupta",
    designation: "Luxury Brand Owner"
  }
];

export default function Testimonials() {
  return (
    <section className="bg-luxury-alabaster text-luxury-dark py-24 px-6 border-t border-luxury-platinum relative overflow-hidden">
      {/* Soft Background Highlight */}
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-luxury-goldLight/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center space-y-3 mb-16">
          <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">Market Validation</p>
          <h2 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-luxury-dark">What Our Partners Say</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-2"></div>
        </div>

        {/* Top Operational Metrics Score Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {METRICS.map((metric) => (
            <div key={metric.label} className="bg-luxury-white border border-luxury-platinum p-6 text-center shadow-2xs">
              <p className="text-3xl font-mono font-light text-luxury-gold mb-1">{metric.score}</p>
              <p className="text-xs font-bold text-luxury-dark tracking-wide">{metric.label}</p>
              <p className="text-[11px] text-neutral-400 font-light mt-0.5">{metric.detail}</p>
            </div>
          ))}
        </div>

        {/* Qualitative Reviews Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {REVIEWS.map((rev, index) => (
            <div 
              key={index} 
              className="bg-luxury-white border border-luxury-platinum p-8 flex flex-col justify-between relative shadow-xs hover:border-luxury-gold/50 transition-colors duration-300"
            >
              {/* Luxury Quote Asset Icon decoration */}
              <Quote className="absolute top-6 right-6 w-8 h-8 text-luxury-platinum/60 stroke-[1.5]" />
              
              <div className="space-y-4">
                {/* 5 Golden Star Indicators */}
                <div className="flex space-x-0.5 text-luxury-gold">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-luxury-gold stroke-none" />
                  ))}
                </div>
                
                <p className="text-xs text-neutral-600 font-light leading-relaxed italic">
                  "{rev.quote}"
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-luxury-platinum flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-luxury-platinum border border-luxury-gold/20 flex items-center justify-center text-luxury-gold font-mono text-xs font-bold">
                  {rev.author[0]}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-luxury-dark tracking-wide">{rev.author}</h4>
                  <p className="text-[10px] text-neutral-400 font-medium tracking-wider">{rev.designation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Trust Seal Banner */}
        <div className="mt-12 flex items-center justify-center space-x-2 text-neutral-400 text-[10px] tracking-widest uppercase font-semibold">
          <Award className="w-4 h-4 text-luxury-gold" />
          <span>BSE Listed Corporate Governance Standards Enforced</span>
        </div>

      </div>
    </section>
  );
}