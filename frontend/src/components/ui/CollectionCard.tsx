import React from 'react';
import { Link } from 'react-router-dom';

interface CollectionCardProps {
  id: string;
  title: string;
  image: string;
  delay?: number;
}

export const CollectionCard: React.FC<CollectionCardProps> = ({ id, title, image, delay = 0 }) => {
  return (
    <Link 
      to={`/collections?category=${id}`}
      className="collection-card group block aspect-[3/4] reveal-scale"
      style={{ animationDelay: `${delay}s` }}
    >
      <img 
        src={image} 
        alt={title} 
        className="w-full h-full object-cover"
        loading="lazy"
      />
      <div className="gold-overlay" />
      <div className="card-shine" />
      
      <div className="absolute inset-0 flex flex-col justify-end p-8 pb-12 z-10">
        <h3 className="font-heading text-2xl md:text-3xl tracking-widest text-pure-white mb-3 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
          {title}
        </h3>
        <span className="font-body text-xs tracking-[0.2em] uppercase text-champagne opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 flex items-center gap-2">
          Explore <span className="w-8 h-[1px] bg-champagne inline-block"></span>
        </span>
      </div>
    </Link>
  );
};
