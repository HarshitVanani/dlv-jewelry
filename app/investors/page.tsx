'use client';

import React, { useState } from 'react';
import { FileText, Download, ShieldAlert, BarChart3, TrendingUp } from 'lucide-react';

const COMPLIANCE_CATEGORIES = [
  {
    title: "Financial Results",
    docs: [
      { name: "Q3 FY26 Audited Financial Statement", date: "Jan 2026", size: "2.4 MB" },
      { name: "Q2 FY26 Unaudited Balance Sheet", date: "Oct 2025", size: "1.8 MB" },
      { name: "Annual Integrated Report FY25", date: "June 2025", size: "8.5 MB" }
    ]
  },
  {
    title: "Shareholding Patterns",
    docs: [
      { name: "Quarterly Shareholding Pattern - Dec 2025", date: "Jan 2026", size: "1.1 MB" },
      { name: "Quarterly Shareholding Pattern - Sept 2025", date: "Oct 2025", size: "1.2 MB" }
    ]
  },
  {
    title: "Statutory Disclosures",
    docs: [
      { name: "BSE Material Event Transcripts", date: "Mar 2026", size: "940 KB" },
      { name: "Code of Corporate Conduct & Governance", date: "Elected 2025", size: "3.1 MB" }
    ]
  }
];

export default function InvestorsPage() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <main className="bg-luxury-alabaster min-h-screen text-luxury-dark pt-32 pb-24 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Page Main Header */}
        <div className="space-y-4 border-b border-luxury-platinum pb-8">
          <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">Publicly Listed Governance</p>
          <h1 className="text-4xl md:text-6xl font-serif font-extralight tracking-wide text-luxury-dark">
            Investor Relations <br />
            <span className="font-light text-neutral-400 italic font-sans text-2xl md:text-4xl">& BSE Compliance Hub</span>
          </h1>
        </div>

        {/* Corporate Metrics Ribbon */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-luxury-white border border-luxury-platinum p-6 flex items-center space-x-4 shadow-2xs">
            <div className="p-3 bg-luxury-platinum text-luxury-gold"><BarChart3 className="w-5 h-5" /></div>
            <div>
              <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Exchange Listing</p>
              <p className="text-sm font-bold text-luxury-dark">BSE Mainboard Listed</p>
            </div>
          </div>
          <div className="bg-luxury-white border border-luxury-platinum p-6 flex items-center space-x-4 shadow-2xs">
            <div className="p-3 bg-luxury-platinum text-luxury-gold"><TrendingUp className="w-5 h-5" /></div>
            <div>
              <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Reporting Cycle</p>
              <p className="text-sm font-bold text-luxury-dark">Q3 FY26 Fully Audited</p>
            </div>
          </div>
          <div className="bg-luxury-white border border-luxury-platinum p-6 flex items-center space-x-4 shadow-2xs">
            <div className="p-3 bg-luxury-platinum text-luxury-gold"><ShieldAlert className="w-5 h-5" /></div>
            <div>
              <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Governance Rating</p>
              <p className="text-sm font-bold text-luxury-gold">Grade A Compliant</p>
            </div>
          </div>
        </div>

        {/* Dynamic Navigation Framework */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Side Tab Selectors */}
          <div className="lg:col-span-4 flex flex-col space-y-2">
            {COMPLIANCE_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.title}
                onClick={() => setActiveTab(idx)}
                suppressHydrationWarning
                className={`p-5 text-left text-xs tracking-wider font-bold transition-all duration-300 border rounded-none cursor-pointer ${
                  activeTab === idx
                    ? 'border-luxury-gold bg-luxury-dark text-luxury-white shadow-sm'
                    : 'border-neutral-200 bg-luxury-white text-luxury-dark hover:border-luxury-gold'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>

          {/* Right Side Filing Document Downloads Panel */}
          <div className="lg:col-span-8 bg-luxury-white border border-luxury-platinum p-8 shadow-sm space-y-6">
            <h3 className="text-xl font-serif font-light text-luxury-dark tracking-wide pb-4 border-b border-luxury-platinum">
              {COMPLIANCE_CATEGORIES[activeTab].title} Filings
            </h3>

            <div className="divide-y divide-luxury-platinum">
              {COMPLIANCE_CATEGORIES[activeTab].docs.map((doc, index) => (
                <div key={index} className="py-4 flex items-center justify-between group first:pt-0 last:pb-0">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-luxury-alabaster border border-neutral-200 text-neutral-400 group-hover:text-luxury-gold transition-colors">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-luxury-dark group-hover:text-luxury-gold transition-colors">{doc.name}</h4>
                      <p className="text-[10px] text-neutral-400 font-mono mt-0.5">{doc.date} • {doc.size}</p>
                    </div>
                  </div>
                  <button 
                    suppressHydrationWarning
                    className="p-2.5 bg-luxury-alabaster hover:bg-luxury-dark text-neutral-500 hover:text-luxury-white border border-neutral-200 transition-all rounded-none cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}