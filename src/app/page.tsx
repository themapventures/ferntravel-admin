'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import * as adminApi from '@/lib/admin-api';
import type { AdminStats, TrailLocation, TourOperator, AuditLogEntry } from '@/types/admin';

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function StatCard({ label, value, sub, tone }: { label: string; value: string | number; sub?: string; tone?: 'amber' | 'red' | 'neutral' }) {
  const subColor = tone === 'amber' ? '#c07a1c' : tone === 'red' ? '#b3432f' : '#1b7a3d';
  return (
    <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
      <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
        {label}
      </p>
      <p className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
        {value}
      </p>
      {sub && (
        <p className="text-[12px] font-semibold mt-1" style={{ color: subColor, fontFamily: 'var(--font-inter)' }}>
          {sub}
        </p>
      )}
    </div>
  );
}

const ACTION_VERB: Record<string, string> = {
  'operator.approved': 'approved operator',
  'operator.rejected': 'rejected operator',
  'operator.suspended': 'suspended operator',
  'operator.reinstated': 'reinstated operator',
  'trail.approved': 'approved trail/location',
  'trail.rejected': 'rejected trail/location',
  'trail.edited': 'edited trail/location',
  'user.blocked': 'suspended user',
  'user.unblocked': 'reinstated user',
  'user.deleted': 'deleted user',
  'user.created': 'created a new account',
  'user.password_reset_sent': 'sent a password reset to',
  'admin.created': 'created a new admin',
  'admin.invited': 'invited an admin',
  'admin.role_changed': 'changed an admin role',
  'category.created': 'created category',
  'category.updated': 'updated category',
  'category.deactivated': 'deactivated category',
  'review.moderated': 'moderated a review',
};

function describeEntry(entry: AuditLogEntry) {
  const verb = ACTION_VERB[entry.action] ?? entry.action;
  const meta = entry.metadata as { email?: string; name?: string; slug?: string } | null;
  const label = meta?.email ?? meta?.name ?? meta?.slug ?? (entry.target_id ? `#${entry.target_id.slice(0, 8)}` : '');
  return { verb, label };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingTrails, setPendingTrails] = useState<TrailLocation[]>([]);
  const [pendingOperators, setPendingOperators] = useState<TourOperator[]>([]);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
  const [flaggedCount, setFlaggedCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.getAdminStats(),
      adminApi.listTrails({ limit: 3, verification_status: 'pending' }),
      adminApi.listOperators({ limit: 20, verification_status: 'pending' }),
      adminApi.getAuditLog({ limit: 6 }),
      adminApi.listFlaggedReviews().catch(() => []),
    ]).then(([s, trails, operators, audit, flagged]) => {
      if (!active) return;
      setStats(s);
      setPendingTrails(trails.data);
      setPendingOperators(operators.data);
      setAuditLog(audit.data);
      setFlaggedCount(flagged.length);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading || !stats) {
    return (
      <AdminLayout>
        <div className="px-6 md:px-10 py-8">
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            Loading dashboard…
          </p>
        </div>
      </AdminLayout>
    );
  }

  const oldestTrailDays = pendingTrails.length
    ? Math.max(...pendingTrails.map((t) => Math.floor((now - new Date(t.created_at).getTime()) / (1000 * 60 * 60 * 24))))
    : 0;

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="mb-8">
          <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
            Admin Dashboard
          </h1>
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            Platform overview &amp; what needs review
          </p>
        </div>

        {/* Queue counters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Link href="/verification">
            <StatCard
              label="Trails Pending"
              value={stats.pending_trail_verifications}
              sub={pendingTrails.length ? `Oldest: ${oldestTrailDays} days` : undefined}
              tone="amber"
            />
          </Link>
          <Link href="/operators">
            <StatCard
              label="Operator Registrations"
              value={stats.pending_operator_verifications}
              sub={pendingOperators.length ? 'Needs review' : undefined}
              tone="amber"
            />
          </Link>
          <Link href="/reviews">
            <StatCard label="Flagged Reviews" value={flaggedCount ?? '—'} sub={flaggedCount ? 'Needs moderation' : undefined} tone="red" />
          </Link>
          <StatCard label="Active Users" value={stats.active_users.toLocaleString()} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Verification Queue preview */}
            <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[16px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                  Verification Queue
                </h2>
                <Link href="/verification" className="text-[13px] font-semibold text-[#1b7a3d] hover:opacity-80">
                  View all &rsaquo;
                </Link>
              </div>
              {pendingTrails.length === 0 ? (
                <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                  Nothing pending right now.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-[#ede8dc]">
                  {pendingTrails.slice(0, 3).map((trail) => (
                    <Link
                      key={trail.id}
                      href={`/verification/${trail.id}`}
                      className="py-3 flex items-center gap-3 hover:bg-[#faf7f2] -mx-2 px-2 rounded-lg transition-colors"
                    >
                      <div className="w-11 h-11 rounded-lg bg-[#e8f2ec] flex items-center justify-center shrink-0 text-[#1b7a3d]">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 20l6-9 4 5 3-4 5 8H3z" />
                          <circle cx="17" cy="6" r="2" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13.5px] font-semibold text-[#3d3229] truncate" style={{ fontFamily: 'var(--font-inter)' }}>
                          {trail.name}{' '}
                          <span className="text-[11px] font-normal text-[#8a8a85] capitalize">({trail.type})</span>
                        </p>
                        <p className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                          Submitted by {trail.uploaded_by_name} · {timeAgo(trail.created_at)}
                        </p>
                      </div>
                      <span
                        className="text-[12px] font-bold px-3 py-1.5 rounded-full text-white shrink-0"
                        style={{ background: '#1b7a3d' }}
                      >
                        Review
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Operators preview */}
            <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[16px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                  Operator Registrations
                </h2>
                <Link href="/operators" className="text-[13px] font-semibold text-[#1b7a3d] hover:opacity-80">
                  View all &rsaquo;
                </Link>
              </div>
              {pendingOperators.length === 0 ? (
                <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                  Nothing pending right now.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-[#ede8dc]">
                  {pendingOperators.map((op) => (
                    <Link
                      key={op.id}
                      href={`/operators/${op.id}`}
                      className="py-3 flex items-center gap-3 hover:bg-[#faf7f2] -mx-2 px-2 rounded-lg transition-colors"
                    >
                      <div
                        className="w-11 h-11 rounded-full text-white flex items-center justify-center shrink-0 font-bold text-[13px]"
                        style={{ background: '#f2a93b', color: '#1a1a1a', fontFamily: 'var(--font-inter)' }}
                      >
                        {op.operator_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13.5px] font-semibold text-[#3d3229] truncate" style={{ fontFamily: 'var(--font-inter)' }}>
                          {op.operator_name}
                        </p>
                        <p className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                          {op.region ?? 'Unknown region'} · {timeAgo(op.created_at)}
                        </p>
                      </div>
                      <span className="text-[12px] font-bold px-3 py-1.5 rounded-full text-white shrink-0" style={{ background: '#1b7a3d' }}>
                        Review
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent activity feed */}
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-6 h-fit">
            <h2 className="text-[16px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
              Recent Activity
            </h2>
            {auditLog.length === 0 ? (
              <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                No admin activity yet.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-[#ede8dc]">
                {auditLog.map((entry) => {
                  const { verb, label } = describeEntry(entry);
                  return (
                    <div key={entry.id} className="py-3">
                      <p className="text-[13px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                        {verb} {label && <strong>{label}</strong>}
                      </p>
                      <p className="text-[11.5px] text-[#8a8a85] mt-0.5" style={{ fontFamily: 'var(--font-inter)' }}>
                        {timeAgo(entry.created_at)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
