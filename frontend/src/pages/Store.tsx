import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Heart, ShoppingBag, Eye } from 'lucide-react';
import { authFetch } from '../context/AuthContext';

interface Product {
  id: string; name: string; price: number; category: string; purity: string;
  image: string; description: string; is_new: number;
}

const categories = ['All', 'Rings', 'Necklaces', 'Earrings', 'Bangles', 'Bridal', 'Diamond', 'Gold', 'Platinum'];
const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price Low to High' },
  { value: 'price_desc', label: 'Price High to Low' },
];

export const Store = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, [category, sort]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category.toLowerCase());
      if (sort) params.set('sort', sort);
      const res = await fetch(`/api/products?${params}`);
      const data = await res.json();
      setProducts(data.products || []);
    } catch { setProducts([]); }
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const addToCart = async (productId: string) => {
    await authFetch('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity: 1 }),
    });
  };

  const addToWishlist = async (productId: string) => {
    await authFetch('/api/wishlist', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId }),
    });
  };

  const filtered = search
    ? products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase()) ||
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

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-10 items-center justify-between">
          <form onSubmit={handleSearch} className="relative w-full md:w-96">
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

        {/* Category Filters */}
        <div className={`flex gap-2 flex-wrap mb-10 ${showFilters ? '' : 'hidden md:flex'}`}>
          {categories.map(c => (
            <button
              key={c} onClick={() => setCategory(c)}
              className={`px-5 py-2 text-xs tracking-widest uppercase transition-colors ${
                category === c ? 'bg-champagne text-matte-black' : 'border border-gold-dim/50 text-mid-grey hover:text-pure-white hover:border-champagne'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="text-center py-20"><p className="font-body text-mid-grey">Loading...</p></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-body text-mid-grey mb-4">No products found</p>
            <button onClick={() => { setSearch(''); setCategory('All'); }} className="text-champagne text-sm underline">Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map(product => (
              <div key={product.id} className="group relative bg-light-grey/5 border border-gold-dim/20 hover:border-champagne/50 transition-all duration-500">
                <Link to={`/product/${product.id}`} className="block aspect-[3/4] overflow-hidden">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  {product.is_new === 1 && (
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
    </div>
  );
};
