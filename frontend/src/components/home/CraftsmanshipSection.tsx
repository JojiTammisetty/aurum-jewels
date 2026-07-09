import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const CraftsmanshipSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Animate steps as they scroll into view
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const steps = gsap.utils.toArray('.craft-step');
      steps.forEach((step: any, i) => {
        gsap.to(step, {
          opacity: 1,
          y: 0,
          scrollTrigger: {
            trigger: step,
            start: "top center+=100",
            end: "bottom center",
            toggleActions: "play reverse play reverse",
            scrub: 1
          }
        });
      });
    });

    return () => mm.revert();
  }, []);

  const steps = [
    { title: 'Design', desc: 'Conceiving the masterpiece through hand-drawn sketches and 3D modeling.' },
    { title: 'Handcrafting', desc: 'Molding the pure gold with ancient techniques passed down through generations.' },
    { title: 'Stone Setting', desc: 'Meticulously placing each VVS-IF diamond and precious gemstone by hand.' },
    { title: 'Polishing', desc: 'Refining every edge to achieve the signature Aurum mirror finish.' },
    { title: 'Certification', desc: 'Rigorous quality checks and hallmarking to ensure purity and authenticity.' },
    { title: 'Delivery', desc: 'Presented in our luxury velvet casing, ready to become a family heirloom.' }
  ];

  return (
    <section ref={containerRef} className="bg-matte-black relative min-h-screen">
      <div className="flex flex-col lg:flex-row">
        
        {/* Left: Sticky Video/Image */}
        <div ref={leftColRef} className="lg:w-1/2 h-[50vh] lg:h-screen relative lg:sticky lg:top-0">
          <img 
            src="/images/green-jewellery.jpeg" 
            alt="Master Artisan at Work" 
            className="w-full h-full object-cover grayscale-[20%]"
          />
          <div className="absolute inset-0 bg-matte-black bg-opacity-40" />
          <div className="absolute inset-0 flex items-center justify-center p-12">
            <h2 className="font-heading text-5xl md:text-7xl text-pure-white tracking-widest text-center opacity-90">
              The Art of<br/><span className="text-champagne italic">Perfection</span>
            </h2>
          </div>
        </div>

        {/* Right: Scrollable Timeline */}
        <div ref={rightColRef} className="lg:w-1/2 py-24 lg:py-32 px-6 md:px-20 relative overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800&auto=format&fit=crop" 
              alt="" 
              className="w-full h-full object-cover opacity-[0.04] grayscale"
            />
          </div>
          <div className="timeline-line" />
          
          <div className="flex flex-col gap-32">
            {steps.map((step, index) => (
              <div key={index} className="craft-step relative z-10 flex flex-col items-center text-center opacity-30 translate-y-10">
                <div className="w-4 h-4 bg-matte-black border-2 border-champagne rounded-full mb-8" />
                <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4">
                  Step 0{index + 1}
                </span>
                <h3 className="font-display text-4xl text-pure-white mb-4">
                  {step.title}
                </h3>
                <p className="font-body text-mid-grey leading-relaxed max-w-sm">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
        
      </div>
    </section>
  );
};
