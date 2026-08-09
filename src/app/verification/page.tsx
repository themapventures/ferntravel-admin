'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import * as adminApi from '@/lib/admin-api';
import type { TrailLocation, VerificationStatus } from '@/types/admin';

const TABS: { key: VerificationStatus; label: string }[] = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
];

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function TypeTag({ type }: { type: 'trail' | 'location' }) {
  return (
    <span
      className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold capitalize"
      style={{ background: '#f5f1e8', color: '#5d5d5a', fontFamily: 'var(--font-inter)' }}
    >
      {type}
    </span>
  );
}

function TrustTag({ count }: { count: number }) {
  if (count === 0) {
    return (
      <span className="text-[12px] font-semibold" style={{ color: '#8a8a85', fontFamily: 'var(--font-inter)' }}>
        First submission
      </span>
    );
  }
  return (
    <span className="text-[12px] font-semibold" style={{ color: '#146030', fontFamily: 'var(--font-inter)' }}>
      {count} approved
    </span>
  );
}

export default function VerificationQueuePage() {
  const [activeTab, setActiveTab] = useState<VerificationStatus>('pending');
  const [search, setSearch] = useState('');
  const [trails, setTrails] = useState<TrailLocation[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminApi.listTrails({ limit: 100, verification_status: activeTab }).then((res) => {
      if (!active) return;
      setTrails(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [activeTab]);

  useEffect(() => {
    adminApi.getAdminStats().then((s) => setPendingCount(s.pending_trail_verifications));
  }, []);

  const filtered = trails
    .filter((t) => t.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
              Verification Queue
            </h1>
            <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              {pendingCount} pending · sorted oldest first
            </p>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search submissions…"
            className="bg-white border border-[#ede8dc] rounded-full px-4 py-2 text-[13.5px] outline-none focus:border-[#1b7a3d] transition-colors w-[240px]"
            style={{ fontFamily: 'var(--font-inter)' }}
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setLoading(true);
                setActiveTab(tab.key);
              }}
              className="px-4 py-2 rounded-full text-[13px] font-bold transition-colors cursor-pointer"
              style={
                activeTab === tab.key
                  ? { background: '#1b7a3d', color: '#fff' }
                  : { background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }
              }
            >
              {tab.label}
              {tab.key === 'pending' && ` (${pendingCount})`}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-[#ede8dc] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#ede8dc]">
                {['', 'Name', 'Type', 'Submitted By', 'Submitted', 'Trust', ''].map((h, i) => (
                  <th
                    key={`${h}-${i}`}
                    className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#8a8a85]"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    No {activeTab} submissions.
                  </td>
                </tr>
              )}
              {!loading && filtered.map((trail) => (
                <tr key={trail.id} className="border-b border-[#f5f1e8] last:border-0 hover:bg-[#faf7f2] transition-colors">
                  <td className="px-4 py-3">
                    <div className="w-10 h-10 rounded-lg bg-[#e8f2ec] flex items-center justify-center text-[#1b7a3d]">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 20l6-9 4 5 3-4 5 8H3z" />
                        <circle cx="17" cy="6" r="2" />
                      </svg>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-[13.5px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                      {trail.name}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <TypeTag type={trail.type} />
                  </td>
                  <td className="px-4 py-3 text-[13px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {trail.uploaded_by_name}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {timeAgo(trail.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <TrustTag count={trail.submitter_stats.approved_count} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/verification/${trail.id}`}
                      className="inline-block text-[12.5px] font-bold px-4 py-1.5 rounded-full text-white"
                      style={{ background: '#1b7a3d', fontFamily: 'var(--font-inter)' }}
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
