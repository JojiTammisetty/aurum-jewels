import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Wishlist = () => {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        
        {/* Title */}
        <div className="text-center mb-16">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">
            Saved Designs
          </span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">
            Your Wishlist
          </h1>
        </div>

        {wishlist.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {wishlist.map((product) => (
              <div key={product.id} className="flex gap-6 p-4 border border-gold-dim bg-transparent items-center">
                <Link to={`/product/${product.id}`} className="w-32 h-32 shrink-0 overflow-hidden bg-transparent">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-grow flex flex-col gap-2">
                  <span className="text-[10px] tracking-widest uppercase text-champagne">{product.category}</span>
                  <Link to={`/product/${product.id}`} className="font-heading text-xl text-pure-white hover:text-champagne transition-colors">
                    {product.name}
                  </Link>
                  <p className="font-body text-sm text-mid-grey">₹ {product.price.toLocaleString('en-IN')}</p>
                  
                  <div className="flex gap-4 mt-2">
                    <button 
                      onClick={() => addToCart(product)}
                      className="text-[10px] tracking-widest uppercase text-champagne hover:text-pure-white flex items-center gap-1"
                    >
                      <ShoppingBag size={12} /> Add to Cart
                    </button>
                    <button 
                      onClick={() => removeFromWishlist(product.id)}
                      className="text-[10px] tracking-widest uppercase text-red-500 hover:text-red-400 flex items-center gap-1"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 border border-dashed border-gold-dim max-w-lg mx-auto">
            <p className="font-body text-mid-grey mb-8">Your wishlist is empty.</p>
            <Link to="/collections" className="btn-gold">Explore Collections</Link>
          </div>
        )}

      </div>
    </div>
  );
};
