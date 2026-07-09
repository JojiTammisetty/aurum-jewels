import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Product } from '../data/products';
import { authFetch } from './AuthContext';

interface WishlistContextType {
  wishlist: Product[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wishlist, setWishlist] = useState<Product[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('aurum_token');
    if (token) {
      authFetch('/api/wishlist')
        .then(res => res.json())
        .then(data => {
          if (data.success && data.items) {
            setWishlist(data.items.map((item: any) => ({
              id: item.product_id,
              name: item.name,
              price: Number(item.price),
              category: item.category || '',
              purity: item.purity || '',
              image: item.image || '',
              gallery: [],
              description: '',
            })));
          }
        })
        .catch(() => {});
    } else {
      setWishlist([]);
    }
  }, []);

  const addToWishlist = async (product: Product) => {
    setWishlist((prev) => {
      if (prev.find(item => item.id === product.id)) return prev;
      return [...prev, product];
    });

    try {
      await authFetch('/api/wishlist', {
        method: 'POST',
        body: JSON.stringify({ product_id: product.id }),
      });
    } catch {}
  };

  const removeFromWishlist = async (productId: string) => {
    setWishlist((prev) => prev.filter(item => item.id !== productId));

    try {
      await authFetch(`/api/wishlist/${productId}`, { method: 'DELETE' });
    } catch {}
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some(item => item.id === productId);
  };

  const clearWishlist = () => {
    setWishlist([]);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, clearWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
