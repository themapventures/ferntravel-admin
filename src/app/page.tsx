'use client';

import { useRequireAuth } from '@/lib/use-require-auth';
import { useAuth } from '@/lib/auth-context';

export default function DashboardPage() {
  const { user, loading } = useRequireAuth();
  const { signOut } = useAuth();

  if (loading || !user) return null;

  return (
    <main className="min-h-screen bg-[#faf7f2] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-[13px] font-semibold text-[#1b7a3d] uppercase tracking-wider mb-2" style={{ fontFamily: 'var(--font-inter)' }}>
        Signed in as {user.full_name ?? user.email}
      </p>
      <h1 className="text-[28px] font-bold text-[#3d3229] mb-2" style={{ fontFamily: 'var(--font-poppins)' }}>
        Admin dashboard
      </h1>
      <p className="text-[14px] text-[#8a8a85] mb-6" style={{ fontFamily: 'var(--font-inter)' }}>
        Screens are coming next — login and access control are live.
      </p>
      <button
        type="button"
        onClick={() => signOut()}
        className="text-[13px] font-semibold text-red-500 hover:text-red-600 transition-colors cursor-pointer"
        style={{ fontFamily: 'var(--font-inter)' }}
      >
        Log Out
      </button>
    </main>
  );
}
