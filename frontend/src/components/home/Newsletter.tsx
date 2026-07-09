import React, { useState } from 'react';
import { GoldButton } from '../ui/GoldButton';

export const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const res = await fetch('/api/newsletter.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
        setEmail('');
      }
    } catch {
      alert('Subscription failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-matte-black section-pad border-y border-gold-dim">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <span className="font-body text-[0.65rem] tracking-[0.4em] uppercase text-champagne mb-4 block reveal">
          The Inner Circle
        </span>
        <h2 className="font-heading text-4xl md:text-5xl tracking-widest text-pure-white mb-6 reveal">
          Join The World of Aurum
        </h2>
        <p className="font-body text-mid-grey mb-12 reveal">
          Subscribe to receive exclusive access to new collections, high jewellery events, 
          and private viewings.
        </p>

        <form onSubmit={handleSubmit} className="relative max-w-xl mx-auto reveal">
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
            className="w-full bg-transparent border-b border-gold-dim py-4 px-2 text-pure-white font-body focus:outline-none focus:border-champagne transition-colors placeholder:text-mid-grey/50"
          />
          <button 
            type="submit"
            disabled={loading}
            className="absolute right-0 top-1/2 -translate-y-1/2 font-body text-xs tracking-widest uppercase text-champagne hover:text-pure-white transition-colors disabled:opacity-50"
          >
            {loading ? '...' : submitted ? 'Subscribed' : 'Subscribe'}
          </button>
        </form>
      </div>
    </section>
  );
};
