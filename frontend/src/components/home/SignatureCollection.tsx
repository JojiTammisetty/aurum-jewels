import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { signatureCollections as fallbackCollections } from '../../data/collections';

export const SignatureCollection = () => {
  const [collections, setCollections] = useState(fallbackCollections);

  useEffect(() => {
    const fetchSignature = async () => {
      try {
        const res = await fetch('/api/collections/signature');
        const data = await res.json();
        if (data.success && data.collections?.length > 0) {
          setCollections(data.collections.map((c: any) => ({
            id: c.id,
            title: c.title,
            subtitle: c.subtitle || c.description,
            image: c.image,
          })));
        }
      } catch {}
    };
    fetchSignature();
  }, []);

  return (
    <section className="bg-transparent section-pad border-y border-gold-dim">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 text-center mb-16">
        <h2 className="font-heading text-4xl md:text-5xl tracking-widest text-pure-white mb-4 reveal">
          Signature Series
        </h2>
        <p className="font-body text-sm tracking-widest uppercase text-champagne reveal">
          The pinnacle of high jewellery
        </p>
      </div>

      <div className="flex flex-col lg:flex-row w-full h-auto lg:h-[80vh]">
        {collections.map((item) => (
          <Link 
            key={item.id}
            to={`/collections?category=${item.id}`}
            className="sig-card group flex-1 h-[50vh] lg:h-full relative overflow-hidden flex flex-col justify-end p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-gold-dim last:border-0"
          >
            <div className="absolute inset-0 z-0">
              <img 
                src={item.image} 
                alt={item.title} 
                className="w-full h-full object-cover grayscale-[30%] opacity-60 group-hover:grayscale-0 group-hover:scale-105 group-hover:opacity-100 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-card-gradient" />
            </div>

            <div className="relative z-10 translate-y-8 group-hover:translate-y-0 transition-transform duration-700">
              <span className="font-body text-[0.6rem] tracking-[0.3em] uppercase text-champagne mb-4 block">
                {item.subtitle}
              </span>
              <h3 className="font-display text-4xl lg:text-5xl tracking-wide text-pure-white mb-6">
                {item.title}
              </h3>
              
              <div className="w-12 h-[1px] bg-champagne group-hover:w-full transition-all duration-700 ease-out" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
