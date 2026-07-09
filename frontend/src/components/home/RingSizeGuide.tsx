import React, { useState } from 'react';
import { GoldButton } from '../ui/GoldButton';

export const RingSizeGuide = () => {
  const [size, setSize] = useState(14); // Default Indian size

  return (
    <section className="bg-matte-black section-pad border-b border-gold-dim border-opacity-30">
      <div className="max-w-5xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center gap-16">
        
        <div className="md:w-1/2 text-center md:text-left reveal-left">
          <h2 className="font-heading text-4xl tracking-widest text-pure-white mb-6">
            Find Your Perfect Fit
          </h2>
          <p className="font-body text-mid-grey mb-8">
            Ensure your ring fits perfectly with our digital sizing guide. 
            Select your known size to see international conversions, or order 
            our complimentary physical sizing kit.
          </p>
          <GoldButton to="/ring-size-guide">
            Open Full Guide
          </GoldButton>
        </div>

        <div className="md:w-1/2 w-full reveal-right">
          <div className="border border-gold-dim p-8 md:p-12 relative overflow-hidden backdrop-gold">
            <div className="absolute top-0 right-0 w-32 h-32 bg-champagne rounded-full mix-blend-overlay filter blur-3xl opacity-20" />
            
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-full border-2 border-champagne flex items-center justify-center mb-8 relative">
                <div className="absolute inset-2 border border-dashed border-champagne rounded-full animate-[spin_20s_linear_infinite]" />
                <span className="font-heading text-4xl text-pure-white">{size}</span>
                <span className="absolute -bottom-6 font-body text-xs tracking-widest text-champagne uppercase">IN Size</span>
              </div>

              <input 
                type="range" 
                min="5" 
                max="30" 
                value={size}
                onChange={(e) => setSize(parseInt(e.target.value))}
                className="w-full max-w-xs accent-champagne h-1 bg-deep-black rounded-lg appearance-none cursor-pointer mb-8"
              />

              <div className="grid grid-cols-3 w-full border-t border-gold-dim pt-6">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-mid-grey mb-1">US Size</p>
                  <p className="text-pure-white font-medium">{(size / 2.5 + 2).toFixed(1)}</p>
                </div>
                <div className="border-x border-gold-dim">
                  <p className="text-[10px] uppercase tracking-widest text-mid-grey mb-1">Diameter</p>
                  <p className="text-pure-white font-medium">{(14 + size * 0.3).toFixed(1)} mm</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-mid-grey mb-1">Circum.</p>
                  <p className="text-pure-white font-medium">{(44 + size).toFixed(1)} mm</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
