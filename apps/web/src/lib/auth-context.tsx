'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api, tokenStore } from './api';

interface User {
  id: string;
  email: string;
  username: string;
  xp: number;
  level: number;
  avatar?: string;
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>(null as never);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function refresh() {
    if (!tokenStore.get()) return setLoading(false);
    try {
      const { user } = await api.me();
      setUser(user);
    } catch {
      tokenStore.clear();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(email: string, password: string) {
    const { token, user } = await api.login({ email, password });
    tokenStore.set(token);
    setUser(user);
    router.push('/dashboard');
  }

  async function register(email: string, username: string, password: string) {
    const { token, user } = await api.register({ email, username, password });
    tokenStore.set(token);
    setUser(user);
    router.push('/dashboard');
  }

  function logout() {
    tokenStore.clear();
    setUser(null);
    router.push('/');
  }

  return <Ctx.Provider value={{ user, loading, login, register, logout, refresh }}>{children}</Ctx.Provider>;
}
