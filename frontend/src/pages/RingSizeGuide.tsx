import React, { useState } from 'react';
import { GoldButton } from '../components/ui/GoldButton';

export const RingSizeGuide = () => {
  const [size, setSize] = useState(14); // default Indian ring size

  const handleDownload = () => {
    // Simulated UI trigger
    alert("Your complimentary sizing kit has been requested!");
  };

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        
        {/* Title */}
        <div className="text-center mb-16">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">
            Interactive Tools
          </span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">
            Ring Sizer
          </h1>
          <div className="w-12 h-[1px] bg-champagne mx-auto mt-6" />
        </div>

        <div className="flex flex-col lg:flex-row gap-16 max-w-5xl mx-auto items-center">
          
          {/* Sizing Tool */}
          <div className="w-full lg:w-1/2 border border-gold-dim p-8 md:p-12 bg-black/40 backdrop-blur-sm">
            <h3 className="font-heading text-2xl text-pure-white mb-8 text-center">Interactive Ring Sizer</h3>
            
            <div className="flex flex-col items-center">
              <div className="w-48 h-48 rounded-full border-2 border-champagne flex items-center justify-center mb-10 relative">
                <div 
                  className="absolute border border-dashed border-champagne rounded-full" 
                  style={{
                    inset: `${(30 - size) * 2}px` // dynamic sizing visualizer
                  }}
                />
                <span className="font-heading text-5xl text-pure-white">{size}</span>
                <span className="absolute -bottom-6 font-body text-[10px] tracking-widest text-champagne uppercase">IN Size</span>
              </div>

              <input 
                type="range" 
                min="6" 
                max="26" 
                value={size}
                onChange={(e) => setSize(parseInt(e.target.value))}
                className="w-full max-w-xs accent-champagne h-1 bg-deep-black rounded-lg appearance-none cursor-pointer mb-8"
              />

              <div className="grid grid-cols-3 w-full border-t border-gold-dim pt-8 text-center gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-mid-grey mb-1">US Size</p>
                  <p className="text-pure-white font-medium text-lg">{(size / 2.5 + 2).toFixed(1)}</p>
                </div>
                <div className="border-x border-gold-dim">
                  <p className="text-[10px] uppercase tracking-widest text-mid-grey mb-1">Diameter</p>
                  <p className="text-pure-white font-medium text-lg">{(14 + size * 0.3).toFixed(1)} mm</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-mid-grey mb-1">Circumference</p>
                  <p className="text-pure-white font-medium text-lg">{(44 + size).toFixed(1)} mm</p>
                </div>
              </div>
            </div>
          </div>

          {/* Guide Content */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center">
            <h3 className="font-heading text-3xl text-pure-white mb-6">How to Measure</h3>
            <div className="flex flex-col gap-6 text-sm text-mid-grey leading-relaxed">
              <p>
                1. Wrap a thin piece of string or paper comfortably around the base of the finger you intend to wear the ring on.
              </p>
              <p>
                2. Mark the exact spot where the string or paper overlaps to form a complete circle.
              </p>
              <p>
                3. Use a ruler to measure the length in millimeters to find the exact circumference, and use our slider tool to identify the correct size.
              </p>
              <div className="w-full h-[1px] bg-gold-dim my-4" />
              <h4 className="font-heading text-xl text-pure-white mb-2">Request A Complimentary Sizing Band</h4>
              <p>
                Still unsure? Let us ship you a physical, reusable metal ring sizing tool free of charge. Simply request it below.
              </p>
              <GoldButton onClick={handleDownload} variant="solid" className="mt-4 self-start">
                Order Sizing Kit
              </GoldButton>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
