'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import { MOCK_USERS } from '@/lib/mock-data';

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const user = MOCK_USERS.find((u) => u.id === params.id);

  const [suspending, setSuspending] = useState(false);
  const [reason, setReason] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  if (!user) {
    return (
      <AdminLayout>
        <div className="px-6 md:px-10 py-8">
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            User not found.
          </p>
          <Link href="/users" className="text-[13px] font-semibold text-[#1b7a3d]">
            &larr; Back to users
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const handleSuspend = () => {
    if (!reason.trim()) return;
    router.push('/users');
  };
  const handleUnsuspend = () => router.push('/users');
  const handleResetPassword = () => showToast(`Password reset link sent to ${user.email}.`);
  const handleDelete = () => {
    if (!window.confirm(`Delete ${user.full_name ?? user.email}'s account? This cannot be undone.`)) return;
    router.push('/users');
  };

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <Link href="/users" className="text-[12.5px] font-semibold text-[#8a8a85] hover:text-[#3d3229] transition-colors" style={{ fontFamily: 'var(--font-inter)' }}>
              &larr; Users
            </Link>
            <div className="flex items-center gap-3 mt-1">
              <h1 className="text-[24px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                {user.full_name ?? 'Unnamed'}
              </h1>
              <span
                className="text-[11.5px] font-bold px-2.5 py-1 rounded-full"
                style={user.is_active ? { background: '#e8f2ec', color: '#146030' } : { background: '#fbe8e6', color: '#b3432f' }}
              >
                {user.is_active ? 'Active' : 'Suspended'}
              </span>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleResetPassword}
              className="px-5 py-2.5 rounded-full text-[13px] font-bold cursor-pointer"
              style={{ background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }}
            >
              Reset Password
            </button>
            {user.is_active ? (
              <button
                type="button"
                onClick={() => setSuspending((v) => !v)}
                className="px-5 py-2.5 rounded-full text-[13px] font-bold border transition-colors cursor-pointer"
                style={{ borderColor: '#f28b6b', color: '#b3432f', background: suspending ? '#fbe8e6' : '#fff' }}
              >
                Suspend / Ban
              </button>
            ) : (
              <button
                type="button"
                onClick={handleUnsuspend}
                className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
                style={{ background: '#1b7a3d' }}
              >
                Reinstate
              </button>
            )}
            <button
              type="button"
              onClick={handleDelete}
              className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
              style={{ background: '#b3432f' }}
            >
              Delete Account
            </button>
          </div>
        </div>

        {suspending && (
          <div className="bg-white rounded-2xl border border-[#f28b6b] p-5 mb-6">
            <label className="block text-[12.5px] font-bold text-[#3d3229] mb-2" style={{ fontFamily: 'var(--font-inter)' }}>
              Reason <span className="text-[#b3432f]">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="e.g. spam submissions, fake reviews — logged to the audit trail."
              className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-3 text-[13.5px] text-[#3d3229] outline-none focus:border-[#b3432f] transition-colors resize-none mb-3"
              style={{ fontFamily: 'var(--font-inter)' }}
            />
            <button
              type="button"
              disabled={!reason.trim()}
              onClick={handleSuspend}
              className="px-5 py-2 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
              style={{ background: '#b3432f' }}
            >
              Confirm Suspension
            </button>
          </div>
        )}

        {/* Account info */}
        <div className="bg-white rounded-2xl border border-[#ede8dc] p-6 mb-6">
          <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
            Account
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1" style={{ fontFamily: 'var(--font-inter)' }}>Email</p>
              <p className="text-[14px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>{user.email}</p>
            </div>
            <div>
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1" style={{ fontFamily: 'var(--font-inter)' }}>Phone</p>
              <p className="text-[14px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>{user.phone_number ?? '—'}</p>
            </div>
            <div>
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1" style={{ fontFamily: 'var(--font-inter)' }}>Role</p>
              <p className="text-[14px] text-[#3d3229] capitalize" style={{ fontFamily: 'var(--font-inter)' }}>{user.role}</p>
            </div>
            <div>
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1" style={{ fontFamily: 'var(--font-inter)' }}>Joined</p>
              <p className="text-[14px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                {new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
              </p>
            </div>
          </div>
        </div>

        {/* Activity */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
            <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
              Bookings
            </p>
            <p className="text-[22px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
              {user.bookings_count}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
            <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
              Trails Submitted
            </p>
            <p className="text-[22px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
              {user.trails_submitted_count}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
            <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
              Reviews Written
            </p>
            <p className="text-[22px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
              {user.reviews_count}
            </p>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1a1a1a] text-white px-5 py-3 rounded-xl shadow-lg">
          <p className="text-[13.5px] font-semibold" style={{ fontFamily: 'var(--font-inter)' }}>
            {toast}
          </p>
        </div>
      )}
    </AdminLayout>
  );
}
