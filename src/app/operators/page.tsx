'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import StatusPill from '@/components/StatusPill';
import * as adminApi from '@/lib/admin-api';
import type { TourOperator, OperatorStatus } from '@/types/admin';

type TabKey = 'all' | OperatorStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Active' },
  { key: 'suspended', label: 'Suspended' },
];

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days < 1) return 'today';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export default function OperatorsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [operators, setOperators] = useState<TourOperator[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    // Backend has no "all statuses" filter — fetch each status bucket and merge, since the
    // list is small enough (tour operators, not customers) that this stays cheap.
    Promise.all([
      adminApi.listOperators({ limit: 100, verification_status: 'pending' }),
      adminApi.listOperators({ limit: 100, verification_status: 'approved' }),
      adminApi.listOperators({ limit: 100, verification_status: 'rejected' }),
      adminApi.listOperators({ limit: 100, verification_status: 'suspended' }),
    ]).then(([pending, approved, rejected, suspended]) => {
      if (!active) return;
      setOperators([...pending.data, ...approved.data, ...rejected.data, ...suspended.data]);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = operators
    .filter((o) => activeTab === 'all' || o.verification_status === activeTab)
    .filter((o) => o.operator_name.toLowerCase().includes(search.trim().toLowerCase()));

  const counts = {
    all: operators.length,
    pending: operators.filter((o) => o.verification_status === 'pending').length,
    approved: operators.filter((o) => o.verification_status === 'approved').length,
    rejected: operators.filter((o) => o.verification_status === 'rejected').length,
    suspended: operators.filter((o) => o.verification_status === 'suspended').length,
  };

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
              Operators
            </h1>
            <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              {counts.approved} active · {counts.pending} pending review · {counts.suspended} suspended
            </p>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search operators…"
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
              onClick={() => setActiveTab(tab.key)}
              className="px-4 py-2 rounded-full text-[13px] font-bold transition-colors cursor-pointer"
              style={
                activeTab === tab.key
                  ? { background: '#1b7a3d', color: '#fff' }
                  : { background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }
              }
            >
              {tab.label} ({counts[tab.key]})
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-[#ede8dc] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#ede8dc]">
                {['Operator', 'Status', 'Tours', 'Rating', 'Joined', ''].map((h, i) => (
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
                  <td colSpan={6} className="px-4 py-10 text-center text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    No operators match.
                  </td>
                </tr>
              )}
              {!loading && filtered.map((op) => (
                <tr key={op.id} className="border-b border-[#f5f1e8] last:border-0 hover:bg-[#faf7f2] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-[12px] shrink-0"
                        style={{ background: '#1b7a3d', fontFamily: 'var(--font-inter)' }}
                      >
                        {op.operator_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-[13.5px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                          {op.operator_name}
                        </p>
                        <p className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                          {op.region ?? '—'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={op.verification_status === 'approved' ? 'approved' : op.verification_status} />
                  </td>
                  <td className="px-4 py-3 text-[13px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {op.total_tours_completed || '—'}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {op.rating_avg > 0 ? `${op.rating_avg} ★` : '—'}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {timeAgo(op.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/operators/${op.id}`}
                      className="inline-block text-[12.5px] font-bold px-4 py-1.5 rounded-full cursor-pointer"
                      style={
                        op.verification_status === 'pending'
                          ? { background: '#1b7a3d', color: '#fff' }
                          : { background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }
                      }
                    >
                      {op.verification_status === 'pending' ? 'Review' : 'View'}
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
