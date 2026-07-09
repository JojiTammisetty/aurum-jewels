import React, { useState, useEffect, useRef } from 'react';
import { authFetch } from '../../context/AuthContext';

export const GoldRateTicker = () => {
  const [rates, setRates] = useState<any[]>([]);
  const tickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await fetch('/api/gold-rates');
        const data = await res.json();
        setRates(data.rates || []);
      } catch {}
    };
    fetchRates();
    const interval = setInterval(fetchRates, 60000);
    return () => clearInterval(interval);
  }, []);

  if (rates.length === 0) return null;

  const items = rates.map(r => `${r.metal} ${r.purity} ${r.price}`).join('  |  ');

  return (
    <div className="bg-matte-black border-y border-gold-dim/20 overflow-hidden py-2">
      <div className="relative overflow-hidden whitespace-nowrap">
        <div
          ref={tickerRef}
          className="inline-block animate-marquee"
          style={{ animation: 'marquee 30s linear infinite' }}
        >
          <span className="font-body text-xs tracking-widest text-champagne/70 mx-4">{items}</span>
          <span className="font-body text-xs tracking-widest text-champagne/70 mx-4">{items}</span>
        </div>
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};
