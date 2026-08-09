'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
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

const ADMIN_ROLES = new Set(['admin', 'developer']);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const profile = await apiFetch<Profile>('/auth/me');
      if (!ADMIN_ROLES.has(profile.role)) {
        await supabase.auth.signOut();
        setUser(null);
        setSession(null);
        return;
      }
      setUser(profile);
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session) await fetchProfile();
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      if (newSession) {
        await fetchProfile();
      } else {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [fetchProfile]);

  // Only Supabase authenticity is checked here — role is enforced separately after login by
  // fetchProfile (called via onAuthStateChange), which signs the session back out immediately
  // if the account isn't admin/developer. That keeps a single source of truth for "is this
  // actually an admin" (the real backend row) instead of trusting anything client-side.
  const signInWithPassword = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const profile = await apiFetch<Profile>('/auth/me').catch(() => null);
    if (!profile || !ADMIN_ROLES.has(profile.role)) {
      await supabase.auth.signOut();
      throw new Error('This account does not have admin access.');
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // ignore — proceed with local sign-out regardless
    }
    try {
      await supabase.auth.signOut();
    } catch {
      // the backend call above may have already revoked the session server-side,
      // so Supabase's own signOut can 403 here — local session state is cleared
      // either way, so this is safe to ignore.
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        signInWithPassword,
        signOut,
        refreshUser: fetchProfile,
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
