import React from 'react';
import { ShieldCheck, Gem, HeadphonesIcon, Lock, Truck, Gift } from 'lucide-react';

export const WhyChooseAurum = () => {
  const features = [
    { icon: <ShieldCheck size={32} strokeWidth={1} />, title: 'BIS Hallmarked Gold', desc: '100% certified 22K pure gold' },
    { icon: <Gem size={32} strokeWidth={1} />, title: 'Certified Diamonds', desc: 'VVS-IF grade, ethically sourced' },
    { icon: <HeadphonesIcon size={32} strokeWidth={1} />, title: 'Lifetime Support', desc: 'Complimentary cleaning & repair' },
    { icon: <Lock size={32} strokeWidth={1} />, title: 'Secure Payments', desc: 'Fully encrypted transactions' },
    { icon: <Truck size={32} strokeWidth={1} />, title: 'Insured Shipping', desc: 'Free secure delivery worldwide' },
    { icon: <Gift size={32} strokeWidth={1} />, title: 'Premium Packaging', desc: 'Luxury velvet box presentation' },
  ];

  return (
    <section className="bg-transparent section-pad border-t border-gold-dim border-opacity-30">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div className="text-center mb-16">
          <h2 className="font-heading text-4xl tracking-widest text-pure-white mb-4 reveal">
            The Aurum Standard
          </h2>
          <div className="w-12 h-[1px] bg-champagne mx-auto reveal" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {features.map((feature, index) => (
            <div key={index} className="flex flex-col items-center text-center gap-4 reveal-scale" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="w-16 h-16 rounded-full border border-gold-dim flex items-center justify-center text-champagne mb-2 group hover:bg-champagne hover:text-matte-black transition-colors duration-500">
                {feature.icon}
              </div>
              <h3 className="font-display text-2xl text-pure-white tracking-wide">
                {feature.title}
              </h3>
              <p className="font-body text-sm text-mid-grey">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
