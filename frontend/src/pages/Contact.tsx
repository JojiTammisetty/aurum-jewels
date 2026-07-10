import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from 'lucide-react';
import { GoldButton } from '../components/ui/GoldButton';
import { authFetch } from '../context/AuthContext';

export const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authFetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          setFormData({ name: '', email: '', message: '' });
        }, 3000);
      }
    } catch {
      alert('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        
        {/* Title */}
        <div className="text-center mb-20">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">
            Get In Touch
          </span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">
            Contact Concierge
          </h1>
          <div className="w-12 h-[1px] bg-champagne mx-auto mt-8" />
        </div>

        <div className="flex flex-col lg:flex-row gap-16 max-w-5xl mx-auto items-stretch">
          
          {/* Contact Details */}
          <div className="lg:w-1/2 flex flex-col justify-between border border-gold-dim p-8 md:p-12 bg-black/40">
            <div className="flex flex-col gap-10">
              <div>
                <h3 className="font-heading text-2xl text-pure-white mb-6">Our Flagship Boutique</h3>
                <div className="flex gap-4 items-start text-mid-grey text-sm">
                  <MapPin className="text-champagne shrink-0 mt-1" />
                  <p className="leading-relaxed">
                    124 Luxury Avenue, Suite 400<br />
                    Mumbai, Maharashtra 400001
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-4 text-mid-grey text-sm border-t border-gold-dim pt-8">
                <div className="flex items-center gap-4">
                  <Phone className="text-champagne" />
                  <span>+91 98765 43210</span>
                </div>
                <div className="flex items-center gap-4">
                  <Mail className="text-champagne" />
                  <span>concierge@aurumjewels.com</span>
                </div>
                <div className="flex items-start gap-4">
                  <Clock className="text-champagne mt-1" />
                  <p>
                    Monday – Saturday: 11:00 AM – 8:00 PM<br />
                    Sunday: By Appointment Only
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:w-1/2 border border-gold-dim p-8 md:p-12 bg-black/40 flex flex-col justify-center">
            {submitted ? (
              <div className="text-center flex flex-col items-center gap-6 py-12">
                <CheckCircle size={48} className="text-champagne animate-bounce" />
                <h3 className="font-heading text-2xl text-pure-white">Message Dispatched</h3>
                <p className="font-body text-sm text-mid-grey">
                  We have received your query. Our private assistant will respond shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <h3 className="font-heading text-2xl text-pure-white mb-4">Send Message</h3>
                
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-widest text-mid-grey">Your Name</label>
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
                  <label className="text-[10px] uppercase tracking-widest text-mid-grey">Message</label>
                  <textarea 
                    rows={5}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    placeholder="How may we assist you?"
                    className="bg-transparent border border-gold-dim focus:border-champagne p-3 focus:outline-none text-pure-white resize-none"
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-gold-solid w-full flex justify-center py-4 mt-2 disabled:opacity-50">
                  {loading ? 'Sending...' : 'Send Message'} <Send size={14} className="ml-2" />
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
