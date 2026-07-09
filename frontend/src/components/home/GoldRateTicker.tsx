import React, { useEffect, useState } from 'react';

const fallbackRates = [
  { label: '24K Gold', price: '₹7,150/g' },
  { label: '22K Gold', price: '₹6,580/g' },
  { label: '18K Gold', price: '₹5,410/g' },
  { label: 'Silver', price: '₹92/g' },
  { label: 'Platinum', price: '₹2,650/g' },
];

export const GoldRateTicker = () => {
  const [rates, setRates] = useState(fallbackRates);

  useEffect(() => {
    fetch('/api/gold-rates')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.rates) {
          setRates(data.rates.map((r: any) => ({
            label: `${r.metal} ${r.purity}`,
            price: r.price,
          })));
        }
      })
      .catch(() => {});
  }, []);

  const duplicatedRates = [...rates, ...rates, ...rates, ...rates];

  return (
    <div className="ticker-wrap py-3 hidden md:block">
      <div className="ticker-content flex items-center">
        {duplicatedRates.map((rate, index) => (
          <div key={index} className="flex items-center gap-4 px-8 border-r border-champagne border-opacity-30">
            <span className="font-body text-[0.65rem] tracking-[0.2em] uppercase text-champagne">
              {rate.label}
            </span>
            <span className="font-heading text-sm text-pure-white tracking-wider">
              {rate.price}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
