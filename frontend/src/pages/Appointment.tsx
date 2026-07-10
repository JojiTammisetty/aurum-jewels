import React, { useState } from 'react';
import { Calendar, Clock, Video, Store, User, Phone, Mail, CheckCircle } from 'lucide-react';
import { GoldButton } from '../components/ui/GoldButton';
import { authFetch } from '../context/AuthContext';

export const Appointment = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'Boutique Visit',
    date: '',
    time: '',
    notes: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authFetch('/api/appointment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setIsSubmitted(true);
      }
    } catch {
      alert('Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-4xl mx-auto px-6">
        
        {/* Banner */}
        <div className="text-center mb-16">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">
            Bespoke Styling
          </span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">
            Private Consultation
          </h1>
          <p className="font-body text-sm text-mid-grey mt-4 max-w-lg mx-auto font-light">
            Book an exclusive video session or boutique visit with our high jewellery stylist.
          </p>
        </div>

        {isSubmitted ? (
          <div className="border border-gold-dim p-12 text-center flex flex-col items-center gap-6 backdrop-gold">
            <CheckCircle size={64} className="text-champagne animate-pulse" />
            <h2 className="font-heading text-3xl text-pure-white">Consultation Requested</h2>
            <p className="font-body text-mid-grey max-w-md">
              Thank you, {formData.name}. Our concierge team will reach out to you within the next 24 hours to confirm your {formData.type} slot.
            </p>
            <GoldButton to="/" variant="solid" className="mt-4">
              Return Home
            </GoldButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="border border-gold-dim p-8 md:p-12 flex flex-col gap-8 bg-black/40 backdrop-blur-sm">
            
            {/* Consultation Type */}
            <div className="flex flex-col gap-4">
              <label className="text-xs uppercase tracking-widest text-champagne">Consultation Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, type: 'Boutique Visit'})}
                  className={`flex items-center gap-4 p-5 border text-left transition-all ${
                    formData.type === 'Boutique Visit' ? 'border-champagne bg-champagne/10' : 'border-gold-dim hover:border-champagne/50'
                  }`}
                >
                  <Store className="text-champagne" size={24} />
                  <div>
                    <h4 className="text-pure-white font-medium text-sm">Boutique Visit</h4>
                    <p className="text-xs text-mid-grey">Visit our private Mumbai salon</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, type: 'Virtual Styling'})}
                  className={`flex items-center gap-4 p-5 border text-left transition-all ${
                    formData.type === 'Virtual Styling' ? 'border-champagne bg-champagne/10' : 'border-gold-dim hover:border-champagne/50'
                  }`}
                >
                  <Video className="text-champagne" size={24} />
                  <div>
                    <h4 className="text-pure-white font-medium text-sm">Virtual Session</h4>
                    <p className="text-xs text-mid-grey">Styling video call</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase tracking-widest text-mid-grey">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="bg-transparent border-b border-gold-dim focus:border-champagne py-3 focus:outline-none text-pure-white"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase tracking-widest text-mid-grey">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="bg-transparent border-b border-gold-dim focus:border-champagne py-3 focus:outline-none text-pure-white"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] uppercase tracking-widest text-mid-grey">Phone Number</label>
                <input 
                  type="tel" 
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="bg-transparent border-b border-gold-dim focus:border-champagne py-3 focus:outline-none text-pure-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-widest text-mid-grey">Date</label>
                  <input 
                    type="date" 
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="bg-transparent border-b border-gold-dim focus:border-champagne py-3 focus:outline-none text-pure-white color-scheme-dark"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-widest text-mid-grey">Time</label>
                  <input 
                    type="time" 
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    className="bg-transparent border-b border-gold-dim focus:border-champagne py-3 focus:outline-none text-pure-white color-scheme-dark"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase tracking-widest text-mid-grey">Special Requests / Preferences</label>
              <textarea 
                rows={4}
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Ex. Looking for diamond engagement rings, custom gold purity options..."
                className="bg-transparent border border-gold-dim focus:border-champagne p-3 focus:outline-none text-pure-white resize-none"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-gold-solid w-full flex justify-center py-4 mt-4 disabled:opacity-50">
              {loading ? 'Booking...' : 'Request Appointment'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
