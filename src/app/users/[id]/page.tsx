'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import * as adminApi from '@/lib/admin-api';
import type { UserAccount } from '@/types/admin';

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const [user, setUser] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  const [suspending, setSuspending] = useState(false);
  const [reason, setReason] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  useEffect(() => {
    let active = true;
    adminApi
      .getUser(userId)
      .then((u) => {
        if (active) {
          setUser(u);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setNotFound(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const handleSuspend = async () => {
    if (!reason.trim() || !user) return;
    setSaving(true);
    try {
      await adminApi.blockUser(user.id);
      router.push('/users');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to suspend.');
      setSaving(false);
    }
  };
  const handleUnsuspend = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await adminApi.unblockUser(user.id);
      router.push('/users');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to reinstate.');
      setSaving(false);
    }
  };
  const handleResetPassword = async () => {
    if (!user) return;
    try {
      await adminApi.sendPasswordReset(user.id);
      showToast(`Password reset link sent to ${user.email}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send reset link.');
    }
  };
  const handleDelete = async () => {
    if (!user) return;
    if (!window.confirm(`Delete ${user.full_name ?? user.email}'s account? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await adminApi.deleteUser(user.id);
      router.push('/users');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete account.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="px-6 md:px-10 py-8">
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            Loading…
          </p>
        </div>
      </AdminLayout>
    );
  }

  if (notFound || !user) {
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
              disabled={saving}
              onClick={handleResetPassword}
              className="px-5 py-2.5 rounded-full text-[13px] font-bold cursor-pointer disabled:opacity-50"
              style={{ background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }}
            >
              Reset Password
            </button>
            {user.is_active ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => setSuspending((v) => !v)}
                className="px-5 py-2.5 rounded-full text-[13px] font-bold border transition-colors cursor-pointer disabled:opacity-50"
                style={{ borderColor: '#f28b6b', color: '#b3432f', background: suspending ? '#fbe8e6' : '#fff' }}
              >
                Suspend / Ban
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleUnsuspend}
                className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
                style={{ background: '#1b7a3d' }}
              >
                {saving ? 'Working…' : 'Reinstate'}
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={handleDelete}
              className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
              style={{ background: '#b3432f' }}
            >
              {saving ? 'Working…' : 'Delete Account'}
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
              disabled={!reason.trim() || saving}
              onClick={handleSuspend}
              className="px-5 py-2 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
              style={{ background: '#b3432f' }}
            >
              {saving ? 'Working…' : 'Confirm Suspension'}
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
            <div>
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1" style={{ fontFamily: 'var(--font-inter)' }}>Sign-up Method</p>
              <p className="text-[14px] text-[#3d3229] capitalize" style={{ fontFamily: 'var(--font-inter)' }}>{user.auth_provider}</p>
            </div>
            <div>
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1" style={{ fontFamily: 'var(--font-inter)' }}>Last Login</p>
              <p className="text-[14px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                {user.last_login_at
                  ? new Date(user.last_login_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                  : 'Never'}
              </p>
            </div>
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
