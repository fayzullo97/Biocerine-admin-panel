import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AuthUser } from '../types';
import {
  SUPER_ADMIN_CREDS,
  findStoreByUsername,
  updateStore,
} from '../lib/storage';

interface AuthCtx {
  user: AuthUser | null;
  login(username: string, password: string): 'ok' | 'first_login' | 'wrong';
  logout(): void;
  completeFirstLogin(newPassword: string): void;
}

const Ctx = createContext<AuthCtx>(null!);

const SESSION_KEY = 'bcr_session';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(SESSION_KEY);
  }, [user]);

  function login(username: string, password: string): 'ok' | 'first_login' | 'wrong' {
    if (
      username.trim().toLowerCase() === SUPER_ADMIN_CREDS.username &&
      password === SUPER_ADMIN_CREDS.password
    ) {
      const u: AuthUser = { id: 'super_admin', username: 'superadmin', role: 'super_admin' };
      setUser(u);
      return 'ok';
    }

    const store = findStoreByUsername(username.trim().toLowerCase());
    if (!store) return 'wrong';

    const correctPwd = store.isFirstLogin ? store.tempPassword : store.password;
    if (password !== correctPwd) return 'wrong';

    const u: AuthUser = {
      id: store.id,
      username: store.username,
      role: 'store_owner',
      storeId: store.id,
      storeName: store.name,
      isFirstLogin: store.isFirstLogin,
    };
    setUser(u);
    return store.isFirstLogin ? 'first_login' : 'ok';
  }

  function logout() {
    setUser(null);
  }

  function completeFirstLogin(newPassword: string) {
    if (!user?.storeId) return;
    updateStore(user.storeId, { password: newPassword, isFirstLogin: false, tempPassword: '' });
    setUser({ ...user, isFirstLogin: false });
  }

  return (
    <Ctx.Provider value={{ user, login, logout, completeFirstLogin }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  return useContext(Ctx);
}
