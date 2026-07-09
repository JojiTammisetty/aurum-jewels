import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Auth = () => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mobile, setMobile] = useState('');

  const { login, register } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(loginData.email, loginData.password);
    setLoading(false);
    if (result.success) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        navigate('/');
      }, 1500);
    } else {
      alert(result.message || 'Login failed. Please try again.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registerData.password !== registerData.confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    setLoading(true);
    const result = await register(registerData.name, registerData.email, mobile, registerData.password, registerData.confirmPassword);
    setLoading(false);
    if (result.success) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setTab('login');
      }, 3000);
    } else {
      alert(result.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-lg mx-auto px-6 md:px-12">
        <div className="text-center mb-12">
          <span className="font-body text-xs tracking-[0.3em] uppercase text-champagne mb-4 block">
            Account
          </span>
          <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">
            {tab === 'login' ? 'Welcome Back' : 'Join Aurum'}
          </h1>
          <div className="w-12 h-[1px] bg-champagne mx-auto mt-8" />
        </div>

        <div className="flex border-b border-gold-dim/50 mb-10">
          <button
            onClick={() => setTab('login')}
            className={`flex-1 pb-4 text-sm tracking-widest uppercase transition-colors ${
              tab === 'login'
                ? 'text-champagne border-b border-champagne'
                : 'text-mid-grey hover:text-pure-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setTab('register')}
            className={`flex-1 pb-4 text-sm tracking-widest uppercase transition-colors ${
              tab === 'register'
                ? 'text-champagne border-b border-champagne'
                : 'text-mid-grey hover:text-pure-white'
            }`}
          >
            Register
          </button>
        </div>

        {submitted && (
          <div className="flex items-center gap-3 text-champagne mb-6 justify-center">
            <CheckCircle size={20} />
            <span className="font-body text-sm">
              {tab === 'login' ? 'Signed in successfully!' : 'Registered successfully!'}
            </span>
          </div>
        )}

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="flex flex-col gap-6">
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
              <input
                type="email"
                required
                value={loginData.email}
                onChange={e => setLoginData({ ...loginData, email: e.target.value })}
                placeholder="Email Address"
                className="w-full bg-transparent border border-gold-dim/50 px-12 py-4 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
              />
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={loginData.password}
                onChange={e => setLoginData({ ...loginData, password: e.target.value })}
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
            <button type="submit" disabled={loading} className="btn-gold w-full">
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="flex flex-col gap-6">
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
              <input
                type="text"
                required
                value={registerData.name}
                onChange={e => setRegisterData({ ...registerData, name: e.target.value })}
                placeholder="Full Name"
                className="w-full bg-transparent border border-gold-dim/50 px-12 py-4 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
              />
            </div>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
              <input
                type="email"
                required
                value={registerData.email}
                onChange={e => setRegisterData({ ...registerData, email: e.target.value })}
                placeholder="Email Address"
                className="w-full bg-transparent border border-gold-dim/50 px-12 py-4 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
              />
            </div>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
              <input
                type="tel"
                required
                value={mobile}
                onChange={e => setMobile(e.target.value)}
                placeholder="Mobile Number"
                className="w-full bg-transparent border border-gold-dim/50 px-12 py-4 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
              />
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={registerData.password}
                onChange={e => setRegisterData({ ...registerData, password: e.target.value })}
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
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mid-grey" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={registerData.confirmPassword}
                onChange={e => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                placeholder="Confirm Password"
                className="w-full bg-transparent border border-gold-dim/50 px-12 py-4 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-gold w-full">
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
