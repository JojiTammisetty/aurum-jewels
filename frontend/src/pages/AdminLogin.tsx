import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (result.user?.role === 'admin') {
        navigate('/admin');
      } else {
        setError('Access denied. Admin privileges required.');
      }
    } else {
      setError(result.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-6">
        <div className="text-center mb-12">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">
            Administration
          </span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">
            Admin Login
          </h1>
          <div className="w-12 h-[1px] bg-champagne mx-auto mt-8" />
        </div>

        <div className="border border-gold-dim/30 p-8">
          <form onSubmit={handleLogin} className="flex flex-col gap-6">
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Admin Email"
                className="w-full bg-transparent border border-gold-dim/50 px-12 py-4 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
              />
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-transparent border border-gold-dim/50 px-12 py-4 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-mid-grey hover:text-champagne transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {error && (
              <p className="font-body text-sm text-red-400 text-center">{error}</p>
            )}

            <button type="submit" disabled={loading} className="btn-gold w-full">
              <span>{loading ? 'Signing In...' : 'Access Admin Panel'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
