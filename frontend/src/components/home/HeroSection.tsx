import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ParticleCanvas } from '../ui/ParticleCanvas';
import { GoldButton } from '../ui/GoldButton';

export const HeroSection = () => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline();

    tl.fromTo(titleRef.current,
      { y: 100, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.5, ease: 'power4.out', delay: 0.5 }
    )
    .fromTo(subtitleRef.current,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'power3.out' },
      '-=0.8'
    )
    .fromTo(buttonsRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'power3.out' },
      '-=0.6'
    );
  }, []);

  return (
    <section className="hero-section">
      {/* Cinematic Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-luminosity filter grayscale contrast-125 brightness-50"
      >
        <source src="/Woman_wearing_diamond_rings_202607091113_202607091304 (online-video-cutter.com).mp4" type="video/mp4" />
      </video>
      
      {/* Gradient Overlay to tint and blend with the slate-grey color palette */}
      <div className="absolute inset-0 bg-hero-gradient opacity-80" />
      
      <ParticleCanvas />

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-5xl mx-auto">
        <h2 
          ref={subtitleRef}
          className="font-body text-xs md:text-sm tracking-[0.4em] uppercase text-champagne mb-6 opacity-0"
        >
          Timeless Elegance in Gold
        </h2>
        
        <h1 
          ref={titleRef}
          className="font-heading text-display leading-none tracking-widest text-pure-white mb-12 opacity-0"
        >
          AURUM <br />
          <span className="text-gold-shimmer block mt-2">JEWELS</span>
        </h1>
        
        <div ref={buttonsRef} className="flex flex-col sm:flex-row gap-6 opacity-0">
          <GoldButton to="/collections" variant="solid">
            Discover Collection
          </GoldButton>
          <GoldButton to="/appointment" variant="outline">
            Book Appointment
          </GoldButton>
        </div>
      </div>
      
      {/* Scroll indicator */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 animate-float opacity-70">
        <span className="font-body text-[0.6rem] tracking-widest uppercase text-pure-white">Scroll</span>
        <div className="w-[1px] h-12 bg-gradient-to-b from-champagne to-transparent" />
      </div>
    </section>
  );
};
