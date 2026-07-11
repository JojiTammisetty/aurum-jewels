import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ui/ProductCard';
import { initScrollAnimations } from '../utils/gsapAnimations';
import type { Product } from '../data/products';
import { products as fallbackProducts } from '../data/products';

export const Collections = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [loading, setLoading] = useState(true);

  const categories = ['All', 'Diamond', 'Gold', 'Platinum', 'Antique', 'Temple', 'Bridal'];

  useEffect(() => {
    const categoryFromUrl = searchParams.get('category') || 'All';
    setSelectedCategory(categoryFromUrl);
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory]);

  useEffect(() => {
    initScrollAnimations();
  }, [selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'All') params.set('category', selectedCategory.toLowerCase());
      const res = await fetch(`/api/products?${params}`);
      const data = await res.json();
      if (data.success && data.products?.length > 0) {
        setProducts(data.products.map((p: any) => ({
          id: p.id, name: p.name, price: Number(p.price), category: p.category,
          productType: p.product_type || p.productType || 'Other',
          purity: p.purity, image: p.image, gallery: p.gallery || [],
          description: p.description, isNew: !!p.is_new,
        })));
      } else {
        setProducts(fallbackProducts);
      }
    } catch {
      setProducts(fallbackProducts);
    }
    setLoading(false);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    if (category === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', category.toLowerCase());
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        
        <div className="text-center mb-16">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">
            Discover Aurum
          </span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">
            {selectedCategory === 'All' ? 'Our Collections' : `${selectedCategory} Collection`}
          </h1>
          <p className="font-body text-sm text-mid-grey mt-4 max-w-lg mx-auto font-light">
            Indulge in absolute craftsmanship and unparalleled luxury. Ethically sourced gems crafted by master jewellers.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-16 border-b border-gold-dim pb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`px-6 py-2 text-xs tracking-widest uppercase font-medium transition-all duration-300 border ${
                selectedCategory.toLowerCase() === category.toLowerCase()
                  ? 'bg-champagne text-matte-black border-champagne'
                  : 'bg-transparent text-pure-white border-gold-dim hover:border-champagne hover:text-champagne'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-24"><p className="font-body text-mid-grey">Loading...</p></div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 gap-y-12">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <p className="font-body text-mid-grey">No products found in this category.</p>
          </div>
        )}

      </div>
    </div>
  );
};
