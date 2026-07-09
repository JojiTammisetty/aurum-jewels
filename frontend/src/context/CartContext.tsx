import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Product } from '../data/products';
import { authFetch } from './AuthContext';

interface CartItem extends Product {
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('aurum_token');
    if (token) {
      authFetch('/api/cart')
        .then(res => res.json())
        .then(data => {
          if (data.success && data.items) {
            setCart(data.items.map((item: any) => ({
              id: item.product_id,
              name: item.name,
              price: Number(item.price),
              category: item.category || '',
              purity: item.purity || '',
              image: item.image || '',
              gallery: [],
              description: '',
              quantity: item.quantity,
            })));
          }
        })
        .catch(() => {});
    } else {
      setCart([]);
    }
  }, []);

  const addToCart = async (product: Product) => {
    setCart((prev) => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });

    try {
      await authFetch('/api/cart', {
        method: 'POST',
        body: JSON.stringify({ product_id: product.id, quantity: 1 }),
      });
    } catch {}
  };

  const removeFromCart = async (productId: string) => {
    setCart((prev) => prev.filter(item => item.id !== productId));
    try {
      const [item] = cart.filter(i => i.id === productId);
      if (item) {
        await authFetch(`/api/cart/${item.id}`, { method: 'DELETE' });
      }
    } catch {}
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity < 1) return;
    setCart((prev) =>
      prev.map(item => (item.id === productId ? { ...item, quantity } : item))
    );
    try {
      const [item] = cart.filter(i => i.id === productId);
      if (item) {
        await authFetch(`/api/cart/${item.id}`, {
          method: 'PUT',
          body: JSON.stringify({ quantity }),
        });
      }
    } catch {}
  };

  const clearCart = async () => {
    setCart([]);
    try {
      await authFetch('/api/cart', { method: 'DELETE' });
    } catch {}
  };

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
