import React from 'react';

export const BrandStatement = () => {
  return (
    <section className="bg-matte-black section-pad overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 md:px-12 text-center">
        <div className="flex flex-col items-center gap-8">
          <span className="gold-line reveal" />
          
          <h2 className="font-heading text-headline tracking-wide text-pure-white leading-tight reveal">
            Crafted Beyond <span className="text-champagne italic pr-2">Time</span>
          </h2>
          
          <p className="font-display text-xl md:text-3xl text-mid-grey leading-relaxed max-w-4xl mx-auto font-light reveal">
            At Aurum Jewels, we believe that true luxury is not just worn; it is inherited. 
            For over three decades, our master artisans have blended ancient techniques with 
            modern sophistication to create masterpieces that transcend generations. Every facet 
            reflects our commitment to perfection.
          </p>
          
          <div className="mt-8 reveal">
            <span className="font-body text-xs tracking-[0.3em] uppercase text-pure-white flex items-center gap-4">
              <span className="w-12 h-[1px] bg-champagne" />
              Established 1995
              <span className="w-12 h-[1px] bg-champagne" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
