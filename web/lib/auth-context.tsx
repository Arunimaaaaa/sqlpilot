'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from './api';

interface User {
  id: number;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const savedToken = localStorage.getItem('sqlpilot_token');
      const savedUser = localStorage.getItem('sqlpilot_user');

      // Reuse a saved session, but never the old hard-coded fake token,
      // which the backend rejects with 401 (that was the "empty app" bug).
      if (savedToken && savedUser && savedToken !== 'demo-session-token') {
        try {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
          setIsLoading(false);
          return;
        } catch (e) {
          localStorage.removeItem('sqlpilot_token');
          localStorage.removeItem('sqlpilot_user');
        }
      }

      // Out-of-the-box: fetch a REAL signed token for the demo user.
      try {
        const res = await api.auth.demo();
        setUser(res.user);
        setToken(res.token);
        localStorage.setItem('sqlpilot_token', res.token);
        localStorage.setItem('sqlpilot_user', JSON.stringify(res.user));
      } catch (e) {
        localStorage.removeItem('sqlpilot_token');
        localStorage.removeItem('sqlpilot_user');
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await api.auth.login({ email, password: pass });
    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('sqlpilot_token', res.token);
    localStorage.setItem('sqlpilot_user', JSON.stringify(res.user));
  };

  const register = async (email: string, pass: string) => {
    const res = await api.auth.register({ email, password: pass });
    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('sqlpilot_token', res.token);
    localStorage.setItem('sqlpilot_user', JSON.stringify(res.user));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('sqlpilot_token');
    localStorage.removeItem('sqlpilot_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {isLoading ? (
        <div className="min-h-screen flex items-center justify-center bg-app text-ink3">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-line2 border-t-accent animate-spin" />
            <p className="text-sm">Starting SQLPilot…</p>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
