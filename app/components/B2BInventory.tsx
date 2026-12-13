'use client';

import React, { useState } from 'react';
import { Search, SlidersHorizontal, ShieldCheck, ArrowRight, Bookmark, BookmarkCheck } from 'lucide-react';
import { useVault } from '@/app/context/VaultContext';

const MOCK_INVENTORY = [
  { lotId: 'DLV-CVD-8091', shape: 'Round Brilliant', carat: 2.04, color: 'D', clarity: 'VVS1', cut: 'Excellent', status: 'Available' },
  { lotId: 'DLV-CVD-4412', shape: 'Oval Elegance', carat: 1.82, color: 'E', clarity: 'VVS2', cut: 'Ideal', status: 'Available' },
  { lotId: 'DLV-CVD-9921', shape: 'Emerald Cut', carat: 3.01, color: 'F', clarity: 'VS1', cut: 'Excellent', status: 'Allocated' },
  { lotId: 'DLV-CVD-1056', shape: 'Princess Cut', carat: 1.55, color: 'D', clarity: 'VVS1', cut: 'Excellent', status: 'Available' },
  { lotId: 'DLV-CVD-3788', shape: 'Radiant Cut', carat: 2.51, color: 'G', clarity: 'VS2', cut: 'Ideal', status: 'Available' },
  { lotId: 'DLV-CVD-5640', shape: 'Pear Shape', carat: 2.15, color: 'E', clarity: 'VVS2', cut: 'Excellent', status: 'Available' },
];

export default function B2BInventory() {
  const [selectedShape, setSelectedShape] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const { toggleLotAllocation, isAllocated } = useVault();

  const filteredInventory = MOCK_INVENTORY.filter((item) => {
    const matchesShape = selectedShape === 'All' || item.shape === selectedShape;
    const matchesSearch = item.lotId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesShape && matchesSearch;
  });

  return (
    <section id="inventory" className="bg-luxury-white text-luxury-dark py-24 px-6 border-t border-luxury-platinum">
      <div className="max-w-7xl mx-auto">
        
        <div className="text-center space-y-3 mb-16">
          <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">Real-Time Allocation</p>
          <h2 className="text-3xl md:text-5xl font-serif font-light tracking-wide text-luxury-dark">B2B Live Stock Portal</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
        </div>

        <div className="bg-luxury-alabaster border border-luxury-platinum p-6 mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 shadow-2xs">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search Lot ID (e.g., DLV-CVD)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-luxury-white border border-neutral-300 pl-11 pr-4 py-2.5 text-xs text-luxury-dark rounded-none focus:outline-none focus:border-luxury-gold transition-colors font-medium"
            />
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
              <SlidersHorizontal className="w-3.5 h-3.5 text-luxury-gold" />
              <span>Geometry:</span>
            </div>
            <select
              value={selectedShape}
              onChange={(e) => setSelectedShape(e.target.value)}
              className="bg-luxury-white border border-neutral-300 px-4 py-2.5 text-xs text-luxury-dark rounded-none focus:outline-none focus:border-luxury-gold transition-colors font-semibold cursor-pointer"
            >
              <option value="All">All Silhouettes</option>
              <option value="Round Brilliant">Round Brilliant</option>
              <option value="Oval Elegance">Oval Elegance</option>
              <option value="Emerald Cut">Emerald Cut</option>
              <option value="Princess Cut">Princess Cut</option>
              <option value="Pear Shape">Pear Shape</option>
              <option value="Radiant Cut">Radiant Cut</option>
            </select>
          </div>
        </div>

        <div className="w-full overflow-x-auto border border-luxury-platinum shadow-sm bg-luxury-white">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-luxury-platinum/50 border-b border-luxury-platinum text-[10px] tracking-widest text-neutral-500 uppercase font-bold">
                <th className="py-4 px-6">Lot Identifier</th>
                <th className="py-4 px-6">Geometry</th>
                <th className="py-4 px-6">Carat Mass</th>
                <th className="py-4 px-6">Color</th>
                <th className="py-4 px-6">Clarity</th>
                <th className="py-4 px-6">Cut Grade</th>
                <th className="py-4 px-6 text-right">Action Vector</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-luxury-platinum text-xs text-neutral-600 font-medium">
              {filteredInventory.length > 0 ? (
                filteredInventory.map((item) => {
                  const saved = isAllocated(item.lotId);
                  return (
                    <tr key={item.lotId} className="hover:bg-luxury-alabaster/60 transition-colors">
                      <td className="py-4 px-6 font-mono font-bold text-luxury-dark flex items-center space-x-2">
                        <span>{item.lotId}</span>
                      </td>
                      <td className="py-4 px-6">{item.shape}</td>
                      <td className="py-4 px-6 font-mono text-luxury-dark">{item.carat.toFixed(2)} CT</td>
                      <td className="py-4 px-6 font-bold">{item.color}</td>
                      <td className="py-4 px-6 text-luxury-gold font-bold">{item.clarity}</td>
                      <td className="py-4 px-6">
                        <span className="bg-luxury-platinum px-2 py-0.5 text-[10px] uppercase font-semibold text-neutral-700">
                          {item.cut}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button 
                          onClick={() => toggleLotAllocation(item)}
                          suppressHydrationWarning
                          className={`px-4 py-2 text-[10px] tracking-wider uppercase font-bold transition-all duration-300 rounded-none cursor-pointer flex items-center space-x-1.5 ml-auto ${
                            item.status !== 'Available'
                              ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                              : saved
                              ? 'bg-luxury-gold text-luxury-white hover:bg-luxury-dark'
                              : 'bg-luxury-dark text-luxury-white hover:bg-luxury-gold'
                          }`}
                          disabled={item.status !== 'Available'}
                        >
                          {saved ? <BookmarkCheck className="w-3 h-3 fill-current" /> : <Bookmark className="w-3 h-3" />}
                          <span>{item.status !== 'Available' ? 'Hold Locked' : saved ? 'Release Hold' : 'Hold Allocation'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400 font-light italic">
                    No diamond parcels match your current filtration settings.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between border border-luxury-platinum p-4 bg-luxury-alabaster/40 gap-4 text-center sm:text-left">
          <div className="flex items-center space-x-2.5 text-[11px] text-neutral-500 font-medium">
            <ShieldCheck className="w-4 h-4 text-luxury-gold" />
            <span>All vault inventory updates live at 10-minute intervals synced with our Surat vault hubs.</span>
          </div>
          <button 
            suppressHydrationWarning
            className="text-[10px] font-bold uppercase tracking-widest text-luxury-gold hover:text-luxury-dark transition-colors flex items-center space-x-1 cursor-pointer"
          >
            <span>Request Full API Integration</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </section>
  );
}