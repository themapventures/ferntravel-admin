'use client';

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { apiFetch, ApiError } from './api';
import type { Profile } from '@/types/api';

interface AuthContextValue {
  session: Session | null;
  user: Profile | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Only these roles may hold the admin panel session. `developer` is treated as
// super_admin-equivalent by the backend's own loadAdminSubRole middleware.
const ADMIN_ROLES = new Set(['admin', 'developer']);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    try {
      const profile = await apiFetch<Profile>('/auth/me');
      if (!ADMIN_ROLES.has(profile.role)) {
        await supabase.auth.signOut();
        setSession(null);
        setUser(null);
        return;
      }
      setUser(profile);
    } catch {
      await supabase.auth.signOut();
      setSession(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (data.session) await loadProfile();
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (!newSession) setUser(null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    setSession(data.session);
    try {
      const profile = await apiFetch<Profile>('/auth/me');
      if (!ADMIN_ROLES.has(profile.role)) {
        await supabase.auth.signOut();
        setSession(null);
        throw new Error('This account does not have admin access.');
      }
      setUser(profile);
    } catch (err) {
      await supabase.auth.signOut();
      setSession(null);
      if (err instanceof ApiError) throw new Error(err.message);
      throw err;
    }
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        signInWithPassword,
        signOut,
        refreshUser: loadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
