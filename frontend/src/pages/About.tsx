import React, { useEffect } from 'react';
import { initScrollAnimations } from '../utils/gsapAnimations';

export const About = () => {
  useEffect(() => {
    initScrollAnimations();
  }, []);

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        
        {/* Banner */}
        <div className="text-center mb-24">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">
            Our Heritage
          </span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">
            Crafted with Passion
          </h1>
          <div className="w-12 h-[1px] bg-champagne mx-auto mt-8" />
        </div>

        {/* Split Section 1 */}
        <div className="flex flex-col lg:flex-row gap-16 items-center mb-32">
          <div className="lg:w-1/2 reveal-left">
            <img 
              src="https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=1200&auto=format&fit=crop" 
              alt="Atelier workshop" 
              className="w-full h-[60vh] object-cover border border-gold-dim"
            />
          </div>
          <div className="lg:w-1/2 reveal-right flex flex-col items-start">
            <span className="font-body text-xs tracking-widest uppercase text-champagne mb-4">Origin</span>
            <h2 className="font-heading text-4xl text-pure-white mb-6">The Atelier Story</h2>
            <p className="font-body text-mid-grey leading-relaxed mb-6">
              Founded in 1995, Aurum Jewels set out to revolutionize luxury jewellery with a modern minimalist aesthetic. 
              We envisioned a brand where the complexity of traditional gold design is paired perfectly with clean, sleek contours.
            </p>
            <p className="font-body text-mid-grey leading-relaxed">
              Every design is conceptualized in our design studio in Mumbai and custom handcrafted by our artisans in private ateliers. 
              We select only conflict-free diamonds and pure BIS certified gold.
            </p>
          </div>
        </div>

        {/* Split Section 2 */}
        <div className="flex flex-col lg:flex-row-reverse gap-16 items-center mb-32">
          <div className="lg:w-1/2 reveal-right">
            <img 
              src="https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1200&auto=format&fit=crop" 
              alt="Designer sketch" 
              className="w-full h-[60vh] object-cover border border-gold-dim"
            />
          </div>
          <div className="lg:w-1/2 reveal-left flex flex-col items-start">
            <span className="font-body text-xs tracking-widest uppercase text-champagne mb-4">Values</span>
            <h2 className="font-heading text-4xl text-pure-white mb-6">Commitment to Purity</h2>
            <p className="font-body text-mid-grey leading-relaxed mb-6">
              Our gold rates are calculated with complete transparency daily, matching global trading rates exactly. 
              We operate strictly with certified 22K and 18K purity levels, ensuring you invest in true value.
            </p>
            <p className="font-body text-mid-grey leading-relaxed">
              Every ring, pendant, and maang tikka is inspected under strict laboratory tests. For custom appointments, 
              our clients sit directly with the designer to observe the process step-by-step.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
