'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import RowActionsMenu from '@/components/RowActionsMenu';
import { MOCK_USERS } from '@/lib/mock-data';
import type { UserAccount } from '@/types/admin';

function timeAgo(iso: string | null) {
  if (!iso) return 'never';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
  if (days < 1) return 'today';
  return `${days}d ago`;
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
        style={{ fontFamily: 'var(--font-inter)' }}
      />
    </div>
  );
}

function CreateAccountModal({ onClose, onCreate }: { onClose: () => void; onCreate: (u: UserAccount) => void }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'customer' | 'operator'>('customer');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCreate = () => {
    if (!fullName.trim() || !email.trim() || !phone.trim() || password.length < 8) {
      setError('Fill in every field — password must be at least 8 characters.');
      return;
    }
    onCreate({
      id: `local-${Date.now()}`,
      full_name: fullName.trim(),
      email: email.trim(),
      phone_number: phone.trim(),
      role,
      is_active: true,
      created_at: new Date().toISOString(),
      last_login_at: null,
      bookings_count: 0,
      trails_submitted_count: 0,
      reviews_count: 0,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-[440px]" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-[18px] font-bold text-[#3d3229] mb-1" style={{ fontFamily: 'var(--font-poppins)' }}>
          Create Account
        </h2>
        <p className="text-[12.5px] text-[#8a8a85] mb-4" style={{ fontFamily: 'var(--font-inter)' }}>
          Creates a real account directly — no email confirmation step, since an admin is vouching for it.
        </p>
        <div className="flex flex-col gap-3">
          <Field label="Full Name" value={fullName} onChange={setFullName} />
          <Field label="Email" value={email} onChange={setEmail} type="email" />
          <Field label="Phone" value={phone} onChange={setPhone} placeholder="+923001234567" />
          <div>
            <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'customer' | 'operator')}
              className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors capitalize"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              <option value="customer">Customer</option>
              <option value="operator">Operator</option>
            </select>
          </div>
          <Field label="Temporary Password" value={password} onChange={setPassword} type="password" placeholder="At least 8 characters" />
        </div>

        {error && (
          <p className="text-[12.5px] text-[#b3432f] mt-3" style={{ fontFamily: 'var(--font-inter)' }}>
            {error}
          </p>
        )}

        <div className="flex gap-2 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-full text-[13px] font-bold cursor-pointer"
            style={{ background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreate}
            className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
            style={{ background: '#1b7a3d' }}
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-[#1a1a1a] text-white px-5 py-3 rounded-xl shadow-lg">
      <p className="text-[13.5px] font-semibold" style={{ fontFamily: 'var(--font-inter)' }}>
        {message}
      </p>
    </div>
  );
}

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState(MOCK_USERS);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const trimmed = search.trim().toLowerCase();
  const filtered = trimmed
    ? users.filter(
        (u) =>
          (u.full_name ?? '').toLowerCase().includes(trimmed) ||
          u.email.toLowerCase().includes(trimmed) ||
          (u.phone_number ?? '').includes(trimmed),
      )
    : [];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleToggleActive = (id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, is_active: !u.is_active } : u)));
    showToast('Status updated.');
  };

  const handleResetPassword = (email: string) => {
    showToast(`Password reset link sent to ${email}.`);
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete ${name}'s account? This cannot be undone.`)) return;
    setUsers((prev) => prev.filter((u) => u.id !== id));
    showToast('Account deleted.');
  };

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
              Users
            </h1>
            <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              Search/lookup for handling abuse reports or support escalations
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
            style={{ background: '#1b7a3d' }}
          >
            + Create Account
          </button>
        </div>

        <div className="relative mb-6 max-w-[420px]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8a8a85" strokeWidth="2" className="absolute left-4 top-1/2 -translate-y-1/2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone…"
            className="w-full bg-white border border-[#ede8dc] rounded-full pl-11 pr-4 py-3 text-[14px] outline-none focus:border-[#1b7a3d] transition-colors"
            style={{ fontFamily: 'var(--font-inter)' }}
          />
        </div>

        {!trimmed ? (
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-10 text-center">
            <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              Search for a user to look up their account.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-10 text-center">
            <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              No matching accounts.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#ede8dc] overflow-visible">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#ede8dc]">
                  {['User', 'Role', 'Status', 'Last Login', ''].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="border-b border-[#f5f1e8] last:border-0 hover:bg-[#faf7f2] transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-[13.5px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                        {u.full_name ?? 'Unnamed'}
                      </p>
                      <p className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                        {u.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-[#3d3229] capitalize" style={{ fontFamily: 'var(--font-inter)' }}>
                      {u.role}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-[11.5px] font-bold px-2.5 py-1 rounded-full"
                        style={u.is_active ? { background: '#e8f2ec', color: '#146030' } : { background: '#fbe8e6', color: '#b3432f' }}
                      >
                        {u.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                      {timeAgo(u.last_login_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu
                        actions={[
                          { label: 'View Profile', onClick: () => router.push(`/users/${u.id}`) },
                          { label: 'Reset Password', onClick: () => handleResetPassword(u.email) },
                          {
                            label: u.is_active ? 'Suspend Account' : 'Reinstate Account',
                            onClick: () => handleToggleActive(u.id),
                            tone: u.is_active ? 'danger' : 'default',
                          },
                          {
                            label: 'Delete Account',
                            onClick: () => handleDelete(u.id, u.full_name ?? u.email),
                            tone: 'danger',
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreate && (
        <CreateAccountModal
          onClose={() => setShowCreate(false)}
          onCreate={(u) => {
            setUsers((prev) => [u, ...prev]);
            setShowCreate(false);
            showToast('Account created.');
          }}
        />
      )}
      {toast && <Toast message={toast} />}
    </AdminLayout>
  );
}
