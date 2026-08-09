'use client';

import { useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import { MOCK_USERS } from '@/lib/mock-data';

function timeAgo(iso: string | null) {
  if (!iso) return 'never';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
  if (days < 1) return 'today';
  return `${days}d ago`;
}

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const trimmed = search.trim().toLowerCase();

  const filtered = trimmed
    ? MOCK_USERS.filter(
        (u) =>
          (u.full_name ?? '').toLowerCase().includes(trimmed) ||
          u.email.toLowerCase().includes(trimmed) ||
          (u.phone_number ?? '').includes(trimmed),
      )
    : [];

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="mb-6">
          <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
            Users
          </h1>
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            Search/lookup for handling abuse reports or support escalations
          </p>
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
          <div className="bg-white rounded-2xl border border-[#ede8dc] overflow-hidden">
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
                      <Link
                        href={`/users/${u.id}`}
                        className="inline-block text-[12.5px] font-bold px-4 py-1.5 rounded-full"
                        style={{ background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
