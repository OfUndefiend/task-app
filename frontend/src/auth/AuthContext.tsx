/* eslint-disable react-refresh/only-export-components */

import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { api } from '../api/clients';
import { jwtDecode } from 'jwt-decode';

type JwtPayload = { sub: number; email: string; exp: number };

type AuthContextValue = {
  token: string | null;
  user: JwtPayload | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));

  const user = useMemo(() => {
    if (!token) return null;
    try {
      return jwtDecode<JwtPayload>(token);
    } catch {
      return null;
    }
  }, [token]);

  const saveToken = useCallback((t: string) => {
    localStorage.setItem('token', t);
    setToken(t);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.post('/auth/login', { email, password });
      saveToken(res.data.access_token as string);
    },
    [saveToken],
  );

  const register = useCallback(
    async (email: string, password: string) => {
      const res = await api.post('/auth/register', { email, password });
      saveToken(res.data.access_token as string);
    },
    [saveToken],
  );

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
  }, []);

  const value: AuthContextValue = {
    token,
    user,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
