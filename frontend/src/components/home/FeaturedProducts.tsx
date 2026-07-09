import React from 'react';
import { ProductCard } from '../ui/ProductCard';
import { products } from '../../data/products';

export const FeaturedProducts = () => {
  const featuredProducts = products.slice(0, 4);

  return (
    <section className="bg-matte-black section-pad border-t border-gold-dim border-opacity-30">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div className="flex flex-col items-center text-center mb-16 gap-4">
          <span className="font-body text-xs tracking-widest uppercase text-champagne reveal">
            Curated Selection
          </span>
          <h2 className="font-heading text-4xl md:text-5xl tracking-widest text-pure-white reveal">
            Featured Masterpieces
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 gap-y-12">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        
        <div className="flex justify-center mt-16 reveal">
          <a href="/collections" className="btn-gold">
            <span>View All Products</span>
          </a>
        </div>
      </div>
    </section>
  );
};
