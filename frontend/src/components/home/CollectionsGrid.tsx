import React, { useState, useEffect } from 'react';
import { CollectionCard } from '../ui/CollectionCard';
import { collections as fallbackCollections } from '../../data/collections';

export const CollectionsGrid = () => {
  const [collections, setCollections] = useState(fallbackCollections);

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        const res = await fetch('/api/collections');
        const data = await res.json();
        if (data.success && data.collections?.length > 0) {
          setCollections(data.collections.map((c: any) => ({
            id: c.id,
            title: c.title,
            description: c.description,
            image: c.image,
          })));
        }
      } catch {}
    };
    fetchCollections();
  }, []);

  return (
    <section className="bg-matte-black section-pad-sm border-t border-gold-dim border-opacity-30">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="reveal-left">
            <h2 className="font-heading text-4xl md:text-5xl tracking-widest text-pure-white mb-4">
              Explore Collections
            </h2>
            <p className="font-body text-sm tracking-widest uppercase text-champagne">
              Masterpieces in every hue
            </p>
          </div>
          <a href="/collections" className="text-xs tracking-[0.2em] uppercase text-pure-white hover:text-champagne border-b border-champagne pb-1 transition-colors reveal-right">
            View All
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {collections.map((collection, index) => (
            <CollectionCard 
              key={collection.id}
              id={collection.id}
              title={collection.title}
              image={collection.image}
              delay={index * 0.1}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
