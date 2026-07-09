import React from 'react';
import { GoldButton } from '../ui/GoldButton';
import { Calendar, Video, Store } from 'lucide-react';

export const AppointmentSection = () => {
  return (
    <section className="relative py-32 overflow-hidden bg-matte-black border-y border-gold-dim">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=2000&auto=format&fit=crop" 
          alt="Bespoke Consultation" 
          className="w-full h-full object-cover opacity-30 grayscale-[50%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-matte-black via-matte-black/90 to-transparent" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-12">
        <div className="md:w-1/2 flex flex-col items-start text-left">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 reveal-left">
            Personal Styling
          </span>
          <h2 className="font-heading text-4xl md:text-5xl lg:text-6xl tracking-widest text-pure-white mb-6 leading-tight reveal-left">
            Book A Private <br />Consultation
          </h2>
          <p className="font-body text-mid-grey max-w-md mb-12 reveal-left">
            Experience our high jewellery collections in a private setting. 
            Our master jewellers and stylists will assist you in finding or 
            creating the perfect piece.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10 w-full max-w-lg reveal-left">
            <div className="flex items-center gap-4 p-4 border border-gold-dim rounded-sm bg-black/50 backdrop-blur-sm">
              <Store className="text-champagne shrink-0" />
              <div>
                <h4 className="text-pure-white font-medium text-sm">Boutique Visit</h4>
                <p className="text-xs text-mid-grey">In-person viewing</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 border border-gold-dim rounded-sm bg-black/50 backdrop-blur-sm">
              <Video className="text-champagne shrink-0" />
              <div>
                <h4 className="text-pure-white font-medium text-sm">Virtual Styling</h4>
                <p className="text-xs text-mid-grey">Video consultation</p>
              </div>
            </div>
          </div>

          <div className="reveal-left">
            <GoldButton to="/appointment" variant="solid">
              Schedule Appointment
            </GoldButton>
          </div>
        </div>
      </div>
    </section>
  );
};
