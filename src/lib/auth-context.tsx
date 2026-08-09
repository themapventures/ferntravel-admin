'use client';

import { createContext, useContext, useState, useCallback } from 'react';
import type { Profile } from '@/types/api';

interface AuthContextValue {
  session: { user: { id: string } } | null;
  user: Profile | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// STUB — no real Supabase/backend auth wired up yet, per instruction. Sign-in always succeeds
// and drops in a mock admin profile so the screens can be reviewed without a real account.
// Swap this whole file back to the real Supabase-backed version (see git history) once told
// to integrate the backend.
const MOCK_USER: Profile = {
  id: 'mock-admin',
  full_name: 'Preview Admin',
  email: 'preview@fernwehtravels.app',
  phone_number: null,
  profile_photo_url: null,
  role: 'admin',
  admin_sub_role: 'super_admin',
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);

  const signInWithPassword = useCallback(async () => {
    setUser(MOCK_USER);
  }, []);

  const signOut = useCallback(async () => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session: user ? { user: { id: user.id } } : null,
        user,
        loading: false,
        signInWithPassword,
        signOut,
        refreshUser: async () => {},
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
