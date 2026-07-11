import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Heart, ShoppingBag, Eye } from 'lucide-react';
import { authFetch, useAuth } from '../context/AuthContext';
import { CollectionCard } from '../components/ui/CollectionCard';
import { ProductCard } from '../components/ui/ProductCard';
import { products as fallbackProducts } from '../data/products';
import { collections as fallbackCollections } from '../data/collections';
import { signatureCollections as fallbackSignatures } from '../data/collections';
import type { Product } from '../data/products';

interface Collection { id: string; title: string; description: string; image: string; }
interface Signature { id: string; title: string; subtitle: string; image: string; }
interface ExploreCard { id: string; title: string; description: string; image: string; button_text: string; button_link: string; }

const typeFilters = ['All', 'Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Bangles'];
const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price Low to High' },
  { value: 'price_desc', label: 'Price High to Low' },
];

export const Store = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>(fallbackProducts.slice(0, 4));
  const [collections, setCollections] = useState<Collection[]>(fallbackCollections);
  const [signatures, setSignatures] = useState<Signature[]>(fallbackSignatures);
  const [exploreCards, setExploreCards] = useState<ExploreCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [sort, setSort] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, [selectedType, sort]);

  useEffect(() => {
    fetchExtraData();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedType !== 'All') params.set('product_type', selectedType.toLowerCase());
      if (sort) params.set('sort', sort);
      const res = await fetch(`/api/products?${params}`);
      const data = await res.json();
      if (data.success && data.products?.length > 0) {
        setProducts(data.products.map((p: any) => ({
          id: p.id, name: p.name, price: Number(p.price), category: p.category,
          productType: p.product_type || p.productType || 'Other',
          purity: p.purity, image: p.image, gallery: p.gallery || [],
          description: p.description, isNew: !!p.is_new,
        })));
      }
    } catch {}
    setLoading(false);
  };

  const fetchExtraData = async () => {
    try {
      const [featRes, colRes, sigRes, expRes] = await Promise.allSettled([
        fetch('/api/products/featured'),
        fetch('/api/collections'),
        fetch('/api/collections/signature'),
        fetch('/api/collections/explore'),
      ]);

      if (featRes.status === 'fulfilled') {
        const d = await featRes.value.json();
        if (d.success && d.products?.length > 0) {
          setFeaturedProducts(d.products.map((p: any) => ({
            id: p.id, name: p.name, price: Number(p.price), category: p.category,
            productType: p.product_type || p.productType || 'Other',
            purity: p.purity, image: p.image, gallery: p.gallery || [],
            description: p.description, isNew: !!p.is_new,
          })));
        }
      }

      if (colRes.status === 'fulfilled') {
        const d = await colRes.value.json();
        if (d.success && d.collections?.length > 0) {
          setCollections(d.collections.map((c: any) => ({ id: c.id, title: c.title, description: c.description, image: c.image })));
        }
      }

      if (sigRes.status === 'fulfilled') {
        const d = await sigRes.value.json();
        if (d.success && d.collections?.length > 0) {
          setSignatures(d.collections.map((c: any) => ({ id: c.id, title: c.title, subtitle: c.subtitle || c.description || '', image: c.image })));
        }
      }

      if (expRes.status === 'fulfilled') {
        const d = await expRes.value.json();
        if (d.success && d.cards?.length > 0) {
          setExploreCards(d.cards.map((c: any) => ({
            id: c.id, title: c.title, description: c.description, image: c.image,
            button_text: c.button_text || 'Explore', button_link: c.button_link || '/collections',
          })));
        }
      }
    } catch {}
  };

  const addToCart = async (productId: string) => {
    if (!authLoading && !isAuthenticated) {
      navigate('/auth');
      return;
    }
    await authFetch('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity: 1 }),
    });
  };

  const addToWishlist = async (productId: string) => {
    if (!authLoading && !isAuthenticated) {
      navigate('/auth');
      return;
    }
    await authFetch('/api/wishlist', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId }),
    });
  };

  const filtered = search
    ? products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase()) ||
        (p.productType && p.productType.toLowerCase().includes(search.toLowerCase())) ||
        p.purity.toLowerCase().includes(search.toLowerCase())
      )
    : products;

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div className="text-center mb-12">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">Curated Selection</span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">The Store</h1>
          <div className="w-12 h-[1px] bg-champagne mx-auto mt-8" />
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-10 items-center justify-between">
          <form onSubmit={e => e.preventDefault()} className="relative w-full md:w-96">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search products, categories, metals..."
              className="w-full bg-transparent border border-gold-dim/50 pl-12 pr-4 py-3 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-mid-grey hover:text-pure-white">
                <X size={14} />
              </button>
            )}
          </form>
          <div className="flex gap-3 items-center">
            <select
              value={sort} onChange={e => setSort(e.target.value)}
              className="bg-transparent border border-gold-dim/50 px-4 py-3 text-sm text-pure-white font-body outline-none focus:border-champagne"
            >
              {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button onClick={() => setShowFilters(!showFilters)} className="md:hidden text-pure-white hover:text-champagne transition-colors">
              <SlidersHorizontal size={20} />
            </button>
          </div>
        </div>

        <div className={`flex gap-2 flex-wrap mb-10 ${showFilters ? '' : 'hidden md:flex'}`}>
            <span className="text-[10px] tracking-widest uppercase text-mid-grey self-center mr-2">Type:</span>
            {typeFilters.map(c => (
              <button
                key={c} onClick={() => setSelectedType(c)}
                className={`px-5 py-2 text-xs tracking-widest uppercase transition-colors ${
                  selectedType === c ? 'bg-champagne text-matte-black' : 'border border-gold-dim/50 text-mid-grey hover:text-pure-white hover:border-champagne'
                }`}
              >
                {c}
              </button>
            ))}
        </div>

        {loading ? (
          <div className="text-center py-20"><p className="font-body text-mid-grey">Loading...</p></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-body text-mid-grey mb-4">No products found</p>
            <button onClick={() => { setSearch(''); setSelectedType('All'); }} className="text-champagne text-sm underline">Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map(product => (
              <div key={product.id} className="group relative bg-light-grey/5 border border-gold-dim/20 hover:border-champagne/50 transition-all duration-500">
                <Link to={`/product/${product.id}`} className="block aspect-[3/4] overflow-hidden">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  {product.isNew === true && (
                    <span className="absolute top-3 left-3 bg-champagne text-matte-black text-[10px] tracking-widest uppercase px-3 py-1">New</span>
                  )}
                  <div className="absolute inset-0 bg-matte-black/0 group-hover:bg-matte-black/40 transition-all duration-500 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100">
                    <button onClick={(e) => { e.preventDefault(); addToWishlist(product.id); }} className="p-2 bg-pure-white/10 backdrop-blur-sm hover:bg-champagne transition-colors">
                      <Heart size={16} className="text-pure-white" />
                    </button>
                    <Link to={`/product/${product.id}`} className="p-2 bg-pure-white/10 backdrop-blur-sm hover:bg-champagne transition-colors">
                      <Eye size={16} className="text-pure-white" />
                    </Link>
                    <button onClick={(e) => { e.preventDefault(); addToCart(product.id); }} className="p-2 bg-pure-white/10 backdrop-blur-sm hover:bg-champagne transition-colors">
                      <ShoppingBag size={16} className="text-pure-white" />
                    </button>
                  </div>
                </Link>
                <div className="p-5">
                  <p className="font-body text-[10px] tracking-widest uppercase text-champagne mb-1">{product.category}</p>
                  <h3 className="font-display text-lg text-pure-white mb-2 truncate">{product.name}</h3>
                  <p className="font-body text-sm text-mid-grey mb-1">{product.purity}</p>
                  <p className="font-heading text-xl text-champagne">₹{product.price.toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {featuredProducts.length > 0 && (
        <section className="mt-24 border-t border-gold-dim/30 pt-16">
          <div className="max-w-[1400px] mx-auto px-6 md:px-12">
            <div className="flex flex-col items-center text-center mb-12 gap-4">
              <span className="font-body text-xs tracking-widest uppercase text-champagne reveal">Curated Selection</span>
              <h2 className="font-heading text-4xl tracking-widest text-pure-white reveal">Featured Masterpieces</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {collections.length > 0 && (
        <section className="mt-24 border-t border-gold-dim/30 pt-16">
          <div className="max-w-[1400px] mx-auto px-6 md:px-12">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
              <div>
                <h2 className="font-heading text-4xl tracking-widest text-pure-white mb-4 reveal">Explore Collections</h2>
                <p className="font-body text-sm tracking-widest uppercase text-champagne reveal">Masterpieces in every hue</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {collections.map((collection, index) => (
                <CollectionCard key={collection.id} id={collection.id} title={collection.title} image={collection.image} delay={index * 0.1} />
              ))}
            </div>
          </div>
        </section>
      )}

      {signatures.length > 0 && (
        <section className="mt-24 border-t border-b border-gold-dim/30 py-16">
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 text-center mb-12">
            <h2 className="font-heading text-4xl tracking-widest text-pure-white mb-4 reveal">Signature Series</h2>
            <p className="font-body text-sm tracking-widest uppercase text-champagne reveal">The pinnacle of high jewellery</p>
          </div>
          <div className="flex flex-col lg:flex-row w-full">
            {signatures.map((item) => (
              <Link key={item.id} to={`/collections?category=${item.id}`}
                className="group flex-1 h-[40vh] lg:h-[50vh] relative overflow-hidden flex flex-col justify-end p-8 border-b lg:border-b-0 lg:border-r border-gold-dim last:border-0">
                <div className="absolute inset-0 z-0">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover grayscale-[30%] opacity-60 group-hover:grayscale-0 group-hover:scale-105 group-hover:opacity-100 transition-all duration-1000" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-matte-black/90 via-matte-black/40 to-transparent" />
                </div>
                <div className="relative z-10 translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                  <span className="font-body text-[0.6rem] tracking-[0.3em] uppercase text-champagne mb-3 block">{item.subtitle}</span>
                  <h3 className="font-display text-2xl lg:text-3xl tracking-wide text-pure-white mb-4">{item.title}</h3>
                  <div className="w-10 h-[1px] bg-champagne group-hover:w-full transition-all duration-700" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {exploreCards.length > 0 && (
        <section className="mt-24">
          <div className="max-w-[1400px] mx-auto px-6 md:px-12">
            <div className="text-center mb-12">
              <h2 className="font-heading text-4xl tracking-widest text-pure-white mb-4 reveal">Discover More</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {exploreCards.map((card) => (
                <Link key={card.id} to={card.button_link || '/collections'}
                  className="group relative h-64 overflow-hidden border border-gold-dim/30 hover:border-champagne/50 transition-all duration-500">
                  <img src={card.image} alt={card.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-matte-black/90 via-matte-black/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="font-heading text-xl text-pure-white mb-2">{card.title}</h3>
                    <p className="font-body text-xs text-mid-grey mb-3 line-clamp-2">{card.description}</p>
                    <span className="text-[0.65rem] tracking-[0.2em] uppercase text-champagne border-b border-champagne pb-0.5 group-hover:w-full transition-all">
                      {card.button_text || 'Explore'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
