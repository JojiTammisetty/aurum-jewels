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

  // OTP verification state
  const [showOtp, setShowOtp] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpPassword, setOtpPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpError, setOtpError] = useState('');
  const [formError, setFormError] = useState('');

  const { login, register, verifyOtp, resendOtp } = useAuth();

  const handleVerifyOtp = async () => {
    setOtpMessage('');
    setOtpError('');
    setLoading(true);
    const res = await verifyOtp(otpEmail, otp);
    if (res.success) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        navigate('/');
      }, 1500);
    } else {
      setOtpError(res.message || 'Invalid code');
    }
    setLoading(false);
  };

  const handleResendOtp = async () => {
    setLoading(true);
    const res = await resendOtp(otpEmail);
    if (res.success) {
      // If backend returned an OTP (email delivery failed), pre-fill it
      if ((res as any).otp) {
        setOtp((res as any).otp);
        setOtpMessage('Email delivery failed — code shown above. Enter it to verify.');
      } else {
        setOtpMessage('New code sent!');
      }
    } else {
      setOtpError(res.message);
    }
    setLoading(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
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
      setFormError(result.message || 'Login failed. Please try again.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (registerData.password !== registerData.confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    if (registerData.password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const result = await register(registerData.name, registerData.email, mobile, registerData.password);
    setLoading(false);
    if (result.success) {
      setOtpEmail(registerData.email);
      setOtpPassword(registerData.password);
      // If backend returned an OTP (email delivery failed), pre-fill it
      if ((result as any).otp) {
        setOtp((result as any).otp);
      }
      setShowOtp(true);
      setRegisterData({ name: '', email: '', password: '', confirmPassword: '' });
      setMobile('');
    } else {
      setFormError(result.message || 'Registration failed. Please try again.');
    }
  };

  if (showOtp) {
    return (
      <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
        <div className="max-w-lg mx-auto px-6 md:px-12">
          <div className="text-center mb-12">
            <h1 className="font-heading text-display tracking-widest text-pure-white uppercase">Aurum</h1>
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
              type="text" maxLength={6} value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full bg-transparent border border-gold-dim/50 px-5 py-4 font-display text-2xl text-center text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne transition-colors tracking-[0.5em]"
            />
            <button onClick={handleVerifyOtp} disabled={loading || otp.length !== 6} className="btn-gold w-full">
              <span>{loading ? 'Verifying...' : 'Confirm'}</span>
            </button>
            <button onClick={handleResendOtp} disabled={loading}
              className="font-body text-xs tracking-widest uppercase text-mid-grey hover:text-pure-white transition-colors text-center">
              Resend Code
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            onClick={() => { setTab('login'); setFormError(''); }}
            className={`flex-1 pb-4 text-sm tracking-widest uppercase transition-colors ${
              tab === 'login'
                ? 'text-champagne border-b border-champagne'
                : 'text-mid-grey hover:text-pure-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('register'); setFormError(''); }}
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
              {tab === 'login' ? 'Signed in successfully!' : 'Account created! Check your email to verify.'}
            </span>
          </div>
        )}

        {formError && (
          <div className="mb-6 px-4 py-3 bg-red-900/30 border border-red-500/30 rounded text-center">
            <p className="font-body text-sm text-red-400">{formError}</p>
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
