import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { Heart, ShieldCheck, ArrowRight, RotateCw, ShoppingBag } from 'lucide-react';
import { ProductCard } from '../components/ui/ProductCard';
import type { Product } from '../data/products';
import { products as fallbackProducts } from '../data/products';

export const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>(fallbackProducts);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'details' | 'specs' | 'shipping'>('details');
  const [selectedImage, setSelectedImage] = useState('');
  const [viewer360Active, setViewer360Active] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);

  const totalFrames = 8;
  const frames = [
    'https://images.unsplash.com/photo-1608042314453-ae338d80c427?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800&auto=format&fit=crop',
  ];

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${id}`);
      const data = await res.json();
      if (data.success && data.product) {
        const p = data.product;
        const parsed: Product = {
          id: p.id, name: p.name, price: Number(p.price), category: p.category,
          productType: p.product_type || p.productType || 'Other',
          purity: p.purity, image: p.image,
          gallery: Array.isArray(p.gallery) ? p.gallery : (typeof p.gallery === 'string' ? JSON.parse(p.gallery || '[]') : []),
          description: p.description, isNew: !!p.is_new,
        };
        setProduct(parsed);
        setSelectedImage(parsed.image);

        const allRes = await fetch('/api/products');
        const allData = await allRes.json();
        if (allData.success && allData.products?.length > 0) {
          setAllProducts(allData.products.map((r: any) => ({
            id: r.id, name: r.name, price: Number(r.price), category: r.category,
            productType: r.product_type || r.productType || 'Other',
            purity: r.purity, image: r.image,
            gallery: Array.isArray(r.gallery) ? r.gallery : (typeof r.gallery === 'string' ? JSON.parse(r.gallery || '[]') : []),
            description: r.description, isNew: !!r.is_new,
          })));
        }
      } else {
        const fallback = fallbackProducts.find(p => p.id === id) || null;
        setProduct(fallback);
        if (fallback) setSelectedImage(fallback.image);
      }
    } catch {
      const fallback = fallbackProducts.find(p => p.id === id) || null;
      setProduct(fallback);
      if (fallback) setSelectedImage(fallback.image);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-matte-black"><p className="font-body text-mid-grey">Loading...</p></div>;
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-matte-black text-pure-white">
        <div className="text-center">
          <h2 className="font-heading text-3xl mb-4">Product Not Found</h2>
          <Link to="/collections" className="btn-gold">Back to Collections</Link>
        </div>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);

  const handleWishlistToggle = () => {
    if (!authLoading && !isAuthenticated) {
      navigate('/auth');
      return;
    }
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const relatedProducts = allProducts.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  let startX = 0;
  const handleMouseDown = (e: React.MouseEvent) => {
    startX = e.clientX;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    const deltaX = e.clientX - startX;
    if (Math.abs(deltaX) > 15) {
      const step = Math.sign(deltaX);
      setCurrentFrame((prev) => (prev - step + totalFrames) % totalFrames);
      startX = e.clientX;
    }
  };

  const handleMouseUp = () => {
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        
        <div className="flex gap-2 text-xs tracking-widest uppercase text-mid-grey mb-12">
          <Link to="/" className="hover:text-champagne transition-colors">Home</Link>
          <span>/</span>
          <Link to="/collections" className="hover:text-champagne transition-colors">Collections</Link>
          <span>/</span>
          <span className="text-pure-white">{product.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-16 mb-24">
          
          <div className="lg:w-1/2 flex flex-col gap-6">
            <div className="relative aspect-square bg-[#0f0f0f] border border-gold-dim overflow-hidden flex items-center justify-center">
              {viewer360Active ? (
                <div 
                  className="viewer-360 w-full h-full cursor-grab active:cursor-grabbing flex items-center justify-center"
                  onMouseDown={handleMouseDown}
                >
                  <img src={frames[currentFrame]} alt="360 View" className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/70 px-4 py-2 rounded-full border border-gold-dim pointer-events-none text-xs text-champagne tracking-widest uppercase">
                    <RotateCw size={14} className="animate-spin-slow" /> Drag to rotate 360°
                  </div>
                </div>
              ) : (
                <img src={selectedImage} alt={product.name} className="w-full h-full object-cover" />
              )}

              <button 
                onClick={() => setViewer360Active(!viewer360Active)}
                className="absolute top-4 right-4 bg-black/70 p-3 rounded-full border border-gold-dim text-champagne hover:bg-champagne hover:text-matte-black transition-colors z-10"
                title="Toggle 360° Viewer"
              >
                <RotateCw size={20} />
              </button>
            </div>

            {!viewer360Active && (
              <div className="flex gap-4">
                <button 
                  onClick={() => setSelectedImage(product.image)}
                  className={`w-24 h-24 border ${selectedImage === product.image ? 'border-champagne' : 'border-gold-dim'} bg-[#0f0f0f] overflow-hidden`}
                >
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                </button>
                {product.gallery.map((img, i) => (
                  <button 
                    key={i}
                    onClick={() => setSelectedImage(img)}
                    className={`w-24 h-24 border ${selectedImage === img ? 'border-champagne' : 'border-gold-dim'} bg-[#0f0f0f] overflow-hidden`}
                  >
                    <img src={img} alt={`Gallery ${i}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:w-1/2 flex flex-col justify-center">
            <span className="font-body text-xs tracking-widest uppercase text-champagne mb-4">
              {product.category} Collection
            </span>
            <h1 className="font-heading text-4xl md:text-5xl text-pure-white mb-6 tracking-wide">
              {product.name}
            </h1>
            <p className="font-heading text-2xl text-pure-white mb-8">
              ₹ {product.price.toLocaleString('en-IN')}
            </p>
            <div className="w-full h-[1px] bg-gold-dim mb-8" />

            <p className="font-body text-mid-grey leading-relaxed mb-8">
              {product.description}
            </p>

            <div className="grid grid-cols-2 gap-6 mb-12">
              <div className="border border-gold-dim p-4">
                <p className="text-[10px] uppercase tracking-widest text-mid-grey mb-1">Metal Purity</p>
                <p className="text-pure-white font-medium">{product.purity}</p>
              </div>
              <div className="border border-gold-dim p-4">
                <p className="text-[10px] uppercase tracking-widest text-mid-grey mb-1">Certification</p>
                <p className="text-pure-white font-medium">BIS Hallmarked & VVS Certified</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <button 
                onClick={() => {
                  if (!authLoading && !isAuthenticated) {
                    navigate('/auth');
                    return;
                  }
                  addToCart(product);
                }}
                className="btn-gold-solid flex-grow flex justify-center"
              >
                <ShoppingBag size={16} className="mr-2" /> Add To Cart
              </button>
              <button 
                onClick={handleWishlistToggle}
                className="btn-gold px-6 flex justify-center"
              >
                <Heart size={18} className="mr-2" fill={isWishlisted ? '#D4AF37' : 'none'} stroke={isWishlisted ? '#D4AF37' : 'currentColor'} /> 
                {isWishlisted ? 'Saved' : 'Wishlist'}
              </button>
            </div>

            <div className="border-t border-gold-dim pt-8">
              <div className="flex gap-8 border-b border-gold-dim pb-4 mb-6">
                {(['details', 'specs', 'shipping'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`text-xs tracking-widest uppercase font-medium transition-colors ${activeTab === tab ? 'text-champagne' : 'text-mid-grey hover:text-pure-white'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === 'details' && (
                <div className="text-sm text-mid-grey leading-relaxed flex flex-col gap-4">
                  <p>Handcrafted by master artisans in our specialized studio atelier. Each stone is set meticulously under micro-vision checks.</p>
                  <div className="flex items-center gap-2 text-champagne text-xs">
                    <ShieldCheck size={16} /> Authentic BIS hallmark certification card included.
                  </div>
                </div>
              )}
              {activeTab === 'specs' && (
                <div className="text-sm text-mid-grey leading-relaxed flex flex-col gap-3">
                  <div className="flex justify-between border-b border-gold-dim border-opacity-10 pb-2">
                    <span>Gold Purity</span>
                    <span className="text-pure-white">{product.purity}</span>
                  </div>
                  <div className="flex justify-between border-b border-gold-dim border-opacity-10 pb-2">
                    <span>Diamond Quality</span>
                    <span className="text-pure-white">VVS Clarity, EF Color</span>
                  </div>
                  <div className="flex justify-between pb-2">
                    <span>Certificate</span>
                    <span className="text-pure-white">IGI Certified</span>
                  </div>
                </div>
              )}
              {activeTab === 'shipping' && (
                <div className="text-sm text-mid-grey leading-relaxed">
                  <p>We offer fully insured complimentary shipping worldwide. Deliveries within India arrive within 3-5 business days. International deliveries require 7-10 business days.</p>
                </div>
              )}
            </div>

          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="border-t border-gold-dim pt-24">
            <h2 className="font-heading text-3xl tracking-widest text-pure-white mb-12 text-center">
              You May Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
