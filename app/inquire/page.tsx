'use client';

import React, { useState } from 'react';
import { Mail, Phone, Building2, Clock, Send, ShieldCheck } from 'lucide-react';

export default function InquirePage() {
  const [inquiryType, setInquiryType] = useState('b2b');
  const [formData, setFormData] = useState({
    fullName: '',
    corporateEmail: '',
    companyName: '',
    tradingDesk: 'Surat HQ',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Inquiry routing request transmitted to the ${formData.tradingDesk} desk successfully.`);
  };

  return (
    <main className="bg-luxury-alabaster min-h-screen text-luxury-dark pt-32 pb-24 px-6">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header Segment */}
        <div className="space-y-4 border-b border-luxury-platinum pb-8">
          <p className="text-[10px] tracking-[0.4em] text-luxury-gold uppercase font-bold">Global Procurement Services</p>
          <h1 className="text-4xl md:text-6xl font-serif font-extralight tracking-wide text-luxury-dark">
            Initiate Concierge <br />
            <span className="font-light text-neutral-400 italic font-sans text-2xl md:text-4xl">& Institutional Inquiries</span>
          </h1>
        </div>

        {/* Dual Column Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Direct Desk Contact Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <h3 className="text-xl font-serif font-light tracking-wide text-luxury-dark">Direct Trading Desks</h3>
              <p className="text-xs text-neutral-400 font-light leading-relaxed">
                Connect directly with our sovereign diamond allocation managers across primary trade nodes.
              </p>
            </div>

            <div className="space-y-4 text-xs font-medium text-neutral-600">
              <div className="bg-luxury-white border border-luxury-platinum p-5 flex items-start space-x-4 shadow-2xs">
                <Building2 className="w-4 h-4 text-luxury-gold mt-0.5" />
                <div>
                  <h4 className="font-bold text-luxury-dark text-[11px] uppercase tracking-wider">Surat Diamond Bourse Node (HQ)</h4>
                  <p className="font-light mt-1">Dev Labtech Venture Ltd. Manufacturing Estate</p>
                  <p className="font-mono text-[10px] text-neutral-400 mt-0.5">Gujarat, India • GMT +5:30</p>
                </div>
              </div>

              <div className="bg-luxury-white border border-luxury-platinum p-5 flex items-start space-x-4 shadow-2xs">
                <Building2 className="w-4 h-4 text-luxury-gold mt-0.5" />
                <div>
                  <h4 className="font-bold text-luxury-dark text-[11px] uppercase tracking-wider">International Trade Hub Desk</h4>
                  <p className="font-light mt-1">Almas Tower Node, DMCC Free Zone</p>
                  <p className="font-mono text-[10px] text-neutral-400 mt-0.5">Dubai, UAE • GMT +4:00</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-luxury-platinum flex items-center space-x-3 text-[10px] tracking-widest uppercase font-semibold text-neutral-400">
              <Clock className="w-4 h-4 text-luxury-gold" />
              <span>Standard Vault Operating Window Applies</span>
            </div>
          </div>

          {/* Right Column: Premium Custom Routing Form Terminal */}
          <div className="lg:col-span-7 bg-luxury-white border border-luxury-platinum p-8 md:p-10 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Intent Selector Tabs */}
              <div className="grid grid-cols-2 gap-4 pb-2">
                <button
                  type="button"
                  onClick={() => setInquiryType('b2b')}
                  className={`py-3 text-center text-[10px] tracking-widest uppercase font-bold border transition-all duration-300 rounded-none cursor-pointer ${
                    inquiryType === 'b2b' ? 'border-luxury-gold bg-luxury-dark text-luxury-white' : 'border-neutral-200 bg-luxury-white text-neutral-500 hover:border-luxury-gold'
                  }`}
                >
                  B2B Wholesale Portal Account
                </button>
                <button
                  type="button"
                  onClick={() => setInquiryType('bespoke')}
                  className={`py-3 text-center text-[10px] tracking-widest uppercase font-bold border transition-all duration-300 rounded-none cursor-pointer ${
                    inquiryType === 'bespoke' ? 'border-luxury-gold bg-luxury-dark text-luxury-white' : 'border-neutral-200 bg-luxury-white text-neutral-500 hover:border-luxury-gold'
                  }`}
                >
                  Bespoke High Jewelry Booking
                </button>
              </div>

              {/* Identity input blocks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">Full Name</label>
                  <input
                    type="text" required
                    placeholder="Enter full name..."
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-luxury-alabaster border border-neutral-300 px-4 py-2.5 text-xs text-luxury-dark rounded-none focus:outline-none focus:border-luxury-gold font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">Corporate Email Address</label>
                  <input
                    type="email" required
                    placeholder="partner@enterprise.com"
                    value={formData.corporateEmail}
                    onChange={(e) => setFormData({ ...formData, corporateEmail: e.target.value })}
                    className="w-full bg-luxury-alabaster border border-neutral-300 px-4 py-2.5 text-xs text-luxury-dark rounded-none focus:outline-none focus:border-luxury-gold font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">Company / Entity Title</label>
                  <input
                    type="text" required={inquiryType === 'b2b'}
                    placeholder="Registered business entity..."
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full bg-luxury-alabaster border border-neutral-300 px-4 py-2.5 text-xs text-luxury-dark rounded-none focus:outline-none focus:border-luxury-gold font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">Target Route Desk</label>
                  <select
                    value={formData.tradingDesk}
                    onChange={(e) => setFormData({ ...formData, tradingDesk: e.target.value })}
                    className="w-full bg-luxury-alabaster border border-neutral-300 px-4 py-2.5 text-xs text-luxury-dark rounded-none focus:outline-none focus:border-luxury-gold font-semibold cursor-pointer"
                  >
                    <option value="Surat HQ">Surat Production Desk (HQ)</option>
                    <option value="Dubai Freezone">Dubai Node Trading Desk</option>
                    <option value="US Logistics">US Logistics Distribution Desk</option>
                  </select>
                </div>
              </div>

              {/* Message Box */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">Specification Details / Notes</label>
                <textarea
                  rows={4} required
                  placeholder="Outline your target distribution quantities, diamond grading parameters, or timeline requirements..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-luxury-alabaster border border-neutral-300 px-4 py-3 text-xs text-luxury-dark rounded-none focus:outline-none focus:border-luxury-gold font-medium resize-none"
                />
              </div>

              {/* Submit Action Triggers */}
              <button
                type="submit"
                className="w-full py-4 bg-luxury-dark text-luxury-white hover:bg-luxury-gold text-xs tracking-widest uppercase transition-colors duration-500 rounded-none font-bold flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
              >
                <span>Transmit Intent Data Manifest</span>
                <Send className="w-3.5 h-3.5" />
              </button>

            </form>
          </div>

        </div>

      </div>
    </main>
  );
}