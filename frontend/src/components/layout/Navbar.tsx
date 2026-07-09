import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, Menu, X, User, LogOut, ChevronRight, Phone, Mail, Shield, LogIn, UserPlus } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { cartCount, clearCart } = useCart();
  const { wishlist, clearWishlist } = useWishlist();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdminPage = location.pathname.startsWith('/admin');
  const isMinimalPage = isAdminPage;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    clearCart();
    clearWishlist();
    logout();
    setProfileOpen(false);
    navigate('/');
  };

  const navLinks = isAuthenticated
    ? [
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
        { name: 'Store', path: '/store' },
        { name: 'Featured Masterpieces', path: '/collections' },
        { name: 'Contact Form', path: '/contact' },
        ...(isAdmin ? [{ name: 'Admin', path: '/admin' }] : []),
      ]
    : [
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
        { name: 'Store', path: '/store' },
        { name: 'Featured Masterpieces', path: '/collections' },
      ];

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        {isMinimalPage ? (
          <>
            {/* Minimal Navbar - Only profile button */}
            <div className="flex-1" />
            <div className="flex items-center justify-end gap-4 shrink-0">
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(true)}
                  className="p-2 text-pure-white border border-gold-dim/30 hover:border-champagne hover:text-champagne transition-all duration-300"
                >
                  <User size={18} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Full Navbar */}
            <div className="flex items-center shrink-0">
              <Link to="/" className="text-center group">
                <h1 className="font-heading text-3xl md:text-4xl tracking-[0.2em] uppercase text-pure-white group-hover:text-gold-shimmer transition-all duration-700">
                  Aurum
                </h1>
                <p className="font-body text-[0.55rem] tracking-[0.4em] uppercase text-champagne mt-1">
                  Jewels
                </p>
              </Link>
            </div>

            <div className="hidden lg:flex items-center justify-center gap-3 flex-1 px-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="px-4 py-2 text-xs uppercase tracking-widest text-pure-white border border-gold-dim/30 hover:border-champagne hover:text-champagne transition-all duration-300 whitespace-nowrap"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="flex items-center justify-end gap-4 shrink-0">
              <button
                className="lg:hidden text-pure-white"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu size={24} />
              </button>
              {isAuthenticated ? (
                <>
                  <Link to="/wishlist" className="relative p-2 text-pure-white border border-gold-dim/30 hover:border-champagne hover:text-champagne transition-all duration-300">
                    <Heart size={18} strokeWidth={1.5} />
                    {wishlist.length > 0 && (
                      <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-champagne text-matte-black text-[10px] font-bold flex items-center justify-center">
                        {wishlist.length}
                      </span>
                    )}
                  </Link>
                  <Link to="/cart" className="relative p-2 text-pure-white border border-gold-dim/30 hover:border-champagne hover:text-champagne transition-all duration-300">
                    <ShoppingBag size={18} strokeWidth={1.5} />
                    {cartCount > 0 && (
                      <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-champagne text-matte-black text-[10px] font-bold flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                  <div className="relative">
                    <button
                      onClick={() => setProfileOpen(true)}
                      className="flex items-center gap-2 p-2 text-pure-white border border-gold-dim/30 hover:border-champagne hover:text-champagne transition-all duration-300"
                    >
                      <User size={18} strokeWidth={1.5} />
                    </button>
                  </div>
                </>
              ) : (
                <button
                  onClick={() => setProfileOpen(true)}
                  className="p-2 text-pure-white border border-gold-dim/30 hover:border-champagne hover:text-champagne transition-all duration-300"
                >
                  <User size={18} strokeWidth={1.5} />
                </button>
              )}
            </div>
          </>
        )}
      </nav>

      {/* Profile Side Panel */}
      <AnimatePresence>
        {profileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] bg-matte-black/60 backdrop-blur-sm"
            onClick={() => setProfileOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 top-0 h-full w-full max-w-md bg-matte-black border-l border-gold-dim/50 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-8 border-b border-gold-dim/50">
                <h2 className="font-heading text-xl tracking-widest uppercase text-champagne">
                  {isAuthenticated ? 'Profile' : 'Account'}
                </h2>
                <button onClick={() => setProfileOpen(false)} className="text-pure-white hover:text-champagne transition-colors">
                  <X size={24} strokeWidth={1} />
                </button>
              </div>

              {isAuthenticated ? (
                <>
                  <div className="flex-1 overflow-y-auto p-8">
                    <div className="flex flex-col items-center mb-10">
                      <div className="w-24 h-24 rounded-full border-2 border-champagne flex items-center justify-center mb-4">
                        <User size={40} strokeWidth={1} className="text-champagne" />
                      </div>
                      <h3 className="font-heading text-2xl tracking-wider text-pure-white">{user?.name}</h3>
                      <p className="font-body text-sm text-champagne mt-1">{user?.role === 'admin' ? 'Administrator' : 'Member'}</p>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-start gap-4 p-4 border border-gold-dim/30">
                        <Mail size={18} strokeWidth={1.5} className="text-champagne mt-0.5 shrink-0" />
                        <div>
                          <p className="font-body text-[10px] tracking-widest uppercase text-mid-grey mb-1">Email</p>
                          <p className="font-body text-sm text-pure-white">{user?.email}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 p-4 border border-gold-dim/30">
                        <Phone size={18} strokeWidth={1.5} className="text-champagne mt-0.5 shrink-0" />
                        <div>
                          <p className="font-body text-[10px] tracking-widest uppercase text-mid-grey mb-1">Mobile</p>
                          <p className="font-body text-sm text-pure-white">{user?.mobile || 'Not provided'}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 p-4 border border-gold-dim/30">
                        <Shield size={18} strokeWidth={1.5} className="text-champagne mt-0.5 shrink-0" />
                        <div>
                          <p className="font-body text-[10px] tracking-widest uppercase text-mid-grey mb-1">Role</p>
                          <p className="font-body text-sm text-pure-white capitalize">{user?.role || 'User'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 border-t border-gold-dim/50">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-3 py-4 border border-champagne text-champagne font-body text-sm tracking-widest uppercase hover:bg-champagne hover:text-matte-black transition-all duration-300"
                    >
                      <LogOut size={18} strokeWidth={1.5} />
                      Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col p-8">
                  <div className="flex flex-col items-center mb-12">
                    <div className="w-24 h-24 rounded-full border-2 border-champagne flex items-center justify-center mb-4">
                      <User size={40} strokeWidth={1} className="text-champagne" />
                    </div>
                    <p className="font-body text-sm text-mid-grey text-center">Sign in to access your wishlist, cart, and orders</p>
                  </div>

                  <div className="space-y-4">
                    <Link
                      to="/auth"
                      onClick={() => setProfileOpen(false)}
                      className="w-full flex items-center justify-center gap-3 py-4 border border-champagne text-champagne font-body text-sm tracking-widest uppercase hover:bg-champagne hover:text-matte-black transition-all duration-300"
                    >
                      <LogIn size={18} strokeWidth={1.5} />
                      Sign In
                    </Link>
                    <Link
                      to="/auth"
                      onClick={() => setProfileOpen(false)}
                      className="w-full flex items-center justify-center gap-3 py-4 bg-champagne text-matte-black font-body text-sm tracking-widest uppercase hover:bg-gold-shimmer transition-all duration-300"
                    >
                      <UserPlus size={18} strokeWidth={1.5} />
                      Register
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[1001] bg-light-grey flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-12">
              <h2 className="font-heading text-2xl tracking-widest uppercase text-champagne">Menu</h2>
              <button onClick={() => setMobileMenuOpen(false)} className="text-pure-white">
                <X size={32} strokeWidth={1} />
              </button>
            </div>
            <div className="flex flex-col gap-8 flex-grow">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-display text-4xl tracking-wider text-pure-white hover:text-champagne transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
            <div className="mt-auto border-t border-gold-dim pt-8">
              {isAuthenticated ? (
                <button
                  onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                  className="text-sm tracking-widest uppercase text-champagne"
                >
                  Sign Out
                </button>
              ) : (
                <div className="flex gap-8">
                  <Link to="/auth" onClick={() => setMobileMenuOpen(false)} className="text-sm tracking-widest uppercase text-champagne">Sign In</Link>
                  <Link to="/auth" onClick={() => setMobileMenuOpen(false)} className="text-sm tracking-widest uppercase text-champagne">Register</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
