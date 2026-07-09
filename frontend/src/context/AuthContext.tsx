import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; message: string }>;
  register: (name: string, email: string, mobile: string, password: string, confirmPassword: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  guestMode: boolean;
  enterAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API = '/api/auth';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [guestMode, setGuestMode] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem('aurum_token');
    const savedUser = localStorage.getItem('aurum_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string, rememberMe = false) => {
    try {
      const res = await fetch(`${API}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('aurum_token', data.token);
        localStorage.setItem('aurum_user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
      }
      return data;
    } catch {
      return { success: false, message: 'Connection error. Please try again.' };
    }
  }, []);

  const register = useCallback(async (name: string, email: string, mobile: string, password: string, confirmPassword: string) => {
    try {
      const res = await fetch(`${API}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, mobile, password, confirmPassword }),
      });
      return await res.json();
    } catch {
      return { success: false, message: 'Connection error. Please try again.' };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('aurum_token');
    localStorage.removeItem('aurum_user');
    setToken(null);
    setUser(null);
    setGuestMode(true);
  }, []);

  const enterAsGuest = useCallback(() => {
    setGuestMode(true);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated: !!user && !!token,
      isAdmin: user?.role === 'admin',
      loading,
      login,
      register,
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

// Helper for authenticated fetch
export const authFetch = async (url: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('aurum_token');
  const headers = { ...options.headers } as Record<string, string>;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  headers['Content-Type'] = 'application/json';
  return fetch(url, { ...options, headers });
};
