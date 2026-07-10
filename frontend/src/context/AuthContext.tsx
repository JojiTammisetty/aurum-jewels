import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface User {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string; user?: User | null }>;
  register: (name: string, email: string, mobile: string, password: string) => Promise<{ success: boolean; message: string; requiresVerification?: boolean }>;
  verifyOtp: (email: string, otp: string) => Promise<{ success: boolean; message: string; token?: string; user?: User }>;
  resendOtp: (email: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  guestMode: boolean;
  enterAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const mapUser = (u: SupabaseUser | null): User | null => {
  if (!u) return null;
  return {
    id: u.id,
    name: u.user_metadata?.name || '',
    email: u.email || '',
    mobile: u.user_metadata?.mobile || '',
    role: u.user_metadata?.role || 'user',
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [guestMode, setGuestMode] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(mapUser(session.user));
      }
      setLoading(false);
    };
    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(mapUser(session?.user ?? null));
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        if (error.message.includes('Invalid login credentials') || error.message.includes('invalid')) {
          return { success: false, message: 'Invalid email or password' };
        }
        if (error.message.includes('Email not confirmed') || error.message.includes('not confirmed')) {
          return { success: false, message: 'Please verify your email before signing in' };
        }
        return { success: false, message: 'Login failed. Please try again.' };
      }
      return {
        success: true,
        message: 'Signed in successfully',
        user: data.user ? mapUser(data.user) : null,
      };
    } catch {
      return { success: false, message: 'Connection error. Please try again.' };
    }
  }, []);

  const register = useCallback(async (name: string, email: string, mobile: string, password: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, mobile, password, confirmPassword: password }),
      });
      const data = await res.json();
      return data;
    } catch {
      return { success: false, message: 'Connection error. Please try again.' };
    }
  }, []);

  const verifyOtp = useCallback(async (email: string, otp: string) => {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      return await res.json();
    } catch {
      return { success: false, message: 'Connection error' };
    }
  }, []);

  const resendOtp = useCallback(async (email: string) => {
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      return await res.json();
    } catch {
      return { success: false, message: 'Connection error' };
    }
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setGuestMode(true);
  }, []);

  const enterAsGuest = useCallback(() => {
    setGuestMode(true);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      loading,
      login,
      register,
      verifyOtp,
      resendOtp,
      logout,
      guestMode,
      enterAsGuest,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const authFetch = async (url: string, options: RequestInit = {}) => {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;
  const headers = { ...options.headers } as Record<string, string>;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  headers['Content-Type'] = 'application/json';
  return fetch(url, { ...options, headers });
};
