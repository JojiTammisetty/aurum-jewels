import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';

const InstagramIcon = ({ size = 18 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const FacebookIcon = ({ size = 18 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const TwitterIcon = ({ size = 18 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

export const Footer = () => {
  return (
    <footer className="bg-transparent pt-24 pb-12 border-t border-gold-dim">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 lg:gap-8 mb-20">
        
        {/* Brand */}
        <div className="flex flex-col gap-6">
          <Link to="/" className="group">
            <h2 className="font-heading text-3xl tracking-[0.2em] uppercase text-pure-white">
              Aurum
            </h2>
            <p className="font-body text-[0.55rem] tracking-[0.4em] uppercase text-champagne mt-1">
              Jewels
            </p>
          </Link>
          <p className="text-sm text-mid-grey leading-relaxed font-light">
            Timeless elegance crafted in gold. A legacy of luxury, bringing you the finest jewels since 1995.
          </p>
          <div className="flex gap-4 mt-2">
            <a href="#" className="w-10 h-10 rounded-full border border-gold-dim flex items-center justify-center text-champagne hover:bg-champagne hover:text-matte-black transition-all">
              <InstagramIcon />
            </a>
            <a href="#" className="w-10 h-10 rounded-full border border-gold-dim flex items-center justify-center text-champagne hover:bg-champagne hover:text-matte-black transition-all">
              <FacebookIcon />
            </a>
            <a href="#" className="w-10 h-10 rounded-full border border-gold-dim flex items-center justify-center text-champagne hover:bg-champagne hover:text-matte-black transition-all">
              <TwitterIcon />
            </a>
          </div>
        </div>

        {/* Explore */}
        <div className="flex flex-col gap-6">
          <h3 className="font-body text-xs tracking-widest uppercase text-pure-white mb-2">Explore</h3>
          <div className="flex flex-col gap-4">
            <Link to="/collections" className="text-sm text-mid-grey hover:text-champagne transition-colors">All Collections</Link>
            <Link to="/collections?category=diamond" className="text-sm text-mid-grey hover:text-champagne transition-colors">High Jewellery</Link>
            <Link to="/appointment" className="text-sm text-mid-grey hover:text-champagne transition-colors">Bespoke Design</Link>
            <Link to="/about" className="text-sm text-mid-grey hover:text-champagne transition-colors">Our Heritage</Link>
          </div>
        </div>

        {/* Assistance */}
        <div className="flex flex-col gap-6">
          <h3 className="font-body text-xs tracking-widest uppercase text-pure-white mb-2">Assistance</h3>
          <div className="flex flex-col gap-4">
            <Link to="/contact" className="text-sm text-mid-grey hover:text-champagne transition-colors">Contact Us</Link>
            <Link to="/appointment" className="text-sm text-mid-grey hover:text-champagne transition-colors">Book an Appointment</Link>
            <Link to="/ring-size-guide" className="text-sm text-mid-grey hover:text-champagne transition-colors">Ring Size Guide</Link>
            <a href="#" className="text-sm text-mid-grey hover:text-champagne transition-colors">Shipping & Returns</a>
          </div>
        </div>

        {/* Contact */}
        <div className="flex flex-col gap-6">
          <h3 className="font-body text-xs tracking-widest uppercase text-pure-white mb-2">Boutique</h3>
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-champagne shrink-0 mt-1" />
              <p className="text-sm text-mid-grey leading-relaxed">
                124 Luxury Avenue, Suite 400<br />
                Mumbai, Maharashtra 400001
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={18} className="text-champagne shrink-0" />
              <p className="text-sm text-mid-grey">+91 98765 43210</p>
            </div>
            <div className="flex items-center gap-3">
              <Mail size={18} className="text-champagne shrink-0" />
              <p className="text-sm text-mid-grey">concierge@aurumjewels.com</p>
            </div>
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t border-gold-dim">
        <p className="text-xs text-mid-grey">
          &copy; {new Date().getFullYear()} Aurum Jewels. All Rights Reserved.
        </p>
        <div className="flex gap-6">
          <a href="#" className="text-xs text-mid-grey hover:text-pure-white transition-colors">Privacy Policy</a>
          <a href="#" className="text-xs text-mid-grey hover:text-pure-white transition-colors">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};
