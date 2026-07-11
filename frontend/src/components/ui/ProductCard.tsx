import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import type { Product } from '../../data/products';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { wishlist, addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const isWishlisted = isInWishlist(product.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!loading && !isAuthenticated) {
      navigate('/auth');
      return;
    }
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!loading && !isAuthenticated) {
      navigate('/auth');
      return;
    }
    addToCart(product);
  };

  return (
    <div className="product-card group flex flex-col gap-4 p-4 pb-6 reveal">
      <div className="relative product-img-wrap">
        {product.isNew && (
          <span className="absolute top-4 left-4 z-10 text-[0.65rem] tracking-widest uppercase text-matte-black bg-champagne px-2 py-1 font-semibold">
            New
          </span>
        )}
        <button 
          onClick={handleWishlistClick}
          className="absolute top-4 right-4 z-10 text-pure-white hover:text-champagne transition-colors p-2"
        >
          <Heart size={20} fill={isWishlisted ? '#D4AF37' : 'none'} stroke={isWishlisted ? '#D4AF37' : 'currentColor'} />
        </button>
        
        <Link to={`/product/${product.id}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
          <div className="quick-view-overlay">
            <span className="flex items-center gap-2 text-pure-white font-body text-xs tracking-widest uppercase border border-pure-white px-4 py-2 hover:bg-pure-white hover:text-matte-black transition-colors">
              <Search size={14} /> Quick View
            </span>
          </div>
        </Link>
      </div>

      <div className="flex flex-col items-center text-center px-2 gap-2 mt-2">
        <span className="text-[0.65rem] tracking-widest uppercase text-champagne">
          {product.category}
        </span>
        <Link to={`/product/${product.id}`} className="hover:text-champagne transition-colors">
          <h3 className="font-heading text-lg md:text-xl text-pure-white tracking-wide">
            {product.name}
          </h3>
        </Link>
        <p className="font-body text-sm text-mid-grey">
          ₹ {product.price.toLocaleString('en-IN')}
        </p>
        
        <button 
          onClick={handleAddToCart}
          className="mt-2 text-[0.65rem] tracking-[0.2em] uppercase text-pure-white hover:text-champagne border-b border-transparent hover:border-champagne transition-all pb-1"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};
