import React from 'react';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GoldButton } from '../components/ui/GoldButton';

export const Cart = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        
        {/* Title */}
        <div className="text-center mb-16">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">
            Selected Pieces
          </span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">
            Your Cart
          </h1>
        </div>

        {cart.length > 0 ? (
          <div className="flex flex-col lg:flex-row gap-16 max-w-6xl mx-auto">
            
            {/* Cart Items */}
            <div className="lg:w-2/3 flex flex-col gap-6">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-6 p-4 border border-gold-dim bg-transparent items-center">
                  <Link to={`/product/${item.id}`} className="w-24 h-24 shrink-0 overflow-hidden bg-transparent">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-grow flex flex-col gap-2">
                    <span className="text-[10px] tracking-widest uppercase text-champagne">{item.category}</span>
                    <Link to={`/product/${item.id}`} className="font-heading text-lg text-pure-white hover:text-champagne transition-colors">
                      {item.name}
                    </Link>
                    <p className="font-body text-sm text-mid-grey">₹ {item.price.toLocaleString('en-IN')}</p>
                    
                    {/* Quantity controls */}
                    <div className="flex items-center gap-3 mt-2">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-mid-grey hover:text-champagne transition-colors p-1 border border-gold-dim rounded-sm"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-mid-grey hover:text-champagne transition-colors p-1 border border-gold-dim rounded-sm"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500 hover:text-red-400 p-2 shrink-0 self-start"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            {/* Summary Column */}
            <div className="lg:w-1/3 border border-gold-dim p-8 bg-transparent flex flex-col gap-6 self-start">
              <h3 className="font-heading text-2xl text-pure-white border-b border-gold-dim pb-4">
                Order Summary
              </h3>

              <div className="flex justify-between text-sm">
                <span className="text-mid-grey">Subtotal</span>
                <span className="text-pure-white">₹ {cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm border-b border-gold-dim pb-4">
                <span className="text-mid-grey">Shipping</span>
                <span className="text-champagne uppercase font-medium">Complimentary</span>
              </div>

              <div className="flex justify-between font-heading text-xl">
                <span>Total</span>
                <span className="text-champagne">₹ {cartTotal.toLocaleString('en-IN')}</span>
              </div>

              <button className="btn-gold-solid w-full flex justify-center py-4 mt-4">
                Checkout Securely <ArrowRight size={16} className="ml-2" />
              </button>

              <div className="flex items-center gap-2 text-[10px] text-mid-grey justify-center mt-2">
                <ShieldCheck size={14} className="text-champagne" /> Fully insured, secure delivery by courier
              </div>
            </div>

          </div>
        ) : (
          <div className="text-center py-24 border border-dashed border-gold-dim max-w-lg mx-auto">
            <p className="font-body text-mid-grey mb-8">Your cart is empty.</p>
            <Link to="/collections" className="btn-gold">Explore Collections</Link>
          </div>
        )}

      </div>
    </div>
  );
};
