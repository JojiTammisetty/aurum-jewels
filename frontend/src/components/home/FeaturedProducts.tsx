import React, { useState, useEffect } from 'react';
import { ProductCard } from '../ui/ProductCard';
import type { Product } from '../../data/products';

export const FeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await fetch('/api/products/featured');
        const data = await res.json();
        if (data.success && data.products?.length > 0) {
          setProducts(data.products.map((p: any) => ({
            id: p.id,
            name: p.name,
            price: Number(p.price),
            category: p.category,
            productType: p.product_type || p.productType || 'Other',
            purity: p.purity,
            image: p.image,
            gallery: p.gallery || [],
            description: p.description,
            isNew: !!p.is_new,
          })));
        } else {
          const fallback = await import('../../data/products');
          setProducts(fallback.products.slice(0, 4));
        }
      } catch {
        const fallback = await import('../../data/products');
        setProducts(fallback.products.slice(0, 4));
      }
    };
    fetchFeatured();
  }, []);

  if (products.length === 0) return null;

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
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        
        <div className="flex justify-center mt-16 reveal">
          <a href="/store" className="btn-gold">
            <span>View All Products</span>
          </a>
        </div>
      </div>
    </section>
  );
};
