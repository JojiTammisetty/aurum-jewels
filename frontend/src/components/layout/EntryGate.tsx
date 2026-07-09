import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';

export const EntryGate: React.FC = () => {
  const { login, register, enterAsGuest } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // OTP verification state
  const [showOtp, setShowOtp] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpError, setOtpError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    if (mode === 'login') {
      const res = await login(email, password);
      if (res.success) {
        setMessage(res.message);
      } else {
        setError(res.message);
      }
    } else {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }
      const res = await register(name, email, mobile, password, confirmPassword);
      if (res.success) {
        setOtpEmail(email);
        setShowOtp(true);
        setMessage(res.message);
        setName('');
        setPassword('');
        setConfirmPassword('');
        setMobile('');
      } else {
        setError(res.message);
      }
    }
    setLoading(false);
  };

  const handleVerifyOtp = async () => {
    setOtpMessage('');
    setOtpError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail, otp }),
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('aurum_token', data.token);
        localStorage.setItem('aurum_user', JSON.stringify(data.user));
        window.location.reload();
      } else {
        setOtpError(data.message || 'Invalid code');
      }
    } catch {
      setOtpError('Connection error');
    }
    setLoading(false);
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail }),
      });
      const data = await res.json();
      if (data.success) {
        setOtpMessage('New code sent!');
      } else {
        setOtpError(data.message);
      }
    } catch {
      setOtpError('Connection error');
    }
    setLoading(false);
  };

  if (showOtp) {
    return (
      <div className="fixed inset-0 z-[9999] bg-matte-black flex items-center justify-center">
        <div className="max-w-md w-full mx-6">
          <div className="text-center mb-12">
            <h1 className="font-heading text-5xl md:text-6xl tracking-[0.2em] uppercase text-pure-white">Aurum</h1>
            <p className="font-body text-xs tracking-[0.4em] uppercase text-champagne mt-2">Jewels</p>
            <div className="w-12 h-[1px] bg-champagne mx-auto mt-8" />
          </div>

          <div className="text-center mb-8">
            <h2 className="font-heading text-2xl text-pure-white mb-2">Verify Your Email</h2>
            <p className="font-body text-sm text-mid-grey">Enter the code sent to {otpEmail}</p>
          </div>

          {otpMessage && <p className="font-body text-sm text-champagne text-center mb-6">{otpMessage}</p>}
          {otpError && <p className="font-body text-sm text-red-400 text-center mb-6">{otpError}</p>}

          <div className="flex flex-col gap-6">
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full bg-transparent border border-gold-dim/50 px-5 py-4 font-display text-2xl text-center text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors tracking-[0.5em]"
            />
            <button onClick={handleVerifyOtp} disabled={loading || otp.length !== 6} className="btn-gold w-full">
              <span>{loading ? 'Verifying...' : 'Confirm'}</span>
            </button>
            <button onClick={handleResendOtp} disabled={loading} className="font-body text-xs tracking-widest uppercase text-mid-grey hover:text-pure-white transition-colors text-center">
              Resend Code
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999] bg-matte-black flex items-center justify-center">
      <div className="max-w-md w-full mx-6">
        <div className="text-center mb-12">
          <h1 className="font-heading text-5xl md:text-6xl tracking-[0.2em] uppercase text-pure-white">
            Aurum
          </h1>
          <p className="font-body text-xs tracking-[0.4em] uppercase text-champagne mt-2">
            Jewels
          </p>
          <div className="w-12 h-[1px] bg-champagne mx-auto mt-8" />
        </div>

        <div className="flex border-b border-gold-dim/50 mb-10">
          <button
            onClick={() => { setMode('login'); setError(''); setMessage(''); }}
            className={`flex-1 pb-4 text-sm tracking-widest uppercase transition-colors ${
              mode === 'login' ? 'text-champagne border-b border-champagne' : 'text-mid-grey hover:text-pure-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setMode('register'); setError(''); setMessage(''); }}
            className={`flex-1 pb-4 text-sm tracking-widest uppercase transition-colors ${
              mode === 'register' ? 'text-champagne border-b border-champagne' : 'text-mid-grey hover:text-pure-white'
            }`}
          >
            Sign Up
          </button>
        </div>

        {message && <p className="font-body text-sm text-champagne text-center mb-6">{message}</p>}
        {error && <p className="font-body text-sm text-red-400 text-center mb-6">{error}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === 'register' && (
            <>
              <input
                type="text" required value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-transparent border border-gold-dim/50 px-5 py-3.5 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
              />
              <input
                type="tel" required value={mobile}
                onChange={e => setMobile(e.target.value)}
                placeholder="Mobile Number"
                className="w-full bg-transparent border border-gold-dim/50 px-5 py-3.5 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
              />
            </>
          )}
          <input
            type="email" required value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full bg-transparent border border-gold-dim/50 px-5 py-3.5 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
          />
          <input
            type="password" required value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full bg-transparent border border-gold-dim/50 px-5 py-3.5 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
          />
          {mode === 'register' && (
            <input
              type="password" required value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="w-full bg-transparent border border-gold-dim/50 px-5 py-3.5 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors"
            />
          )}
          <button type="submit" disabled={loading} className="btn-gold w-full mt-2">
            <span>{loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
          </button>
        </form>

        <div className="mt-8 text-center">
          <button onClick={enterAsGuest} className="font-body text-xs tracking-widest uppercase text-mid-grey hover:text-pure-white transition-colors">
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
};
