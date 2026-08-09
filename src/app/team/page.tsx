'use client';

import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { MOCK_ADMIN_TEAM, MOCK_AUDIT_LOG } from '@/lib/mock-data';
import type { AdminSubRole } from '@/types/admin';

const ROLE_LABEL: Record<AdminSubRole, string> = {
  super_admin: 'Super Admin',
  moderator: 'Moderator',
  support: 'Support',
};

const ROLE_TONE: Record<AdminSubRole, { bg: string; fg: string }> = {
  super_admin: { bg: '#fdf0dd', fg: '#c07a1c' },
  moderator: { bg: '#e8f2ec', fg: '#146030' },
  support: { bg: '#f5f1e8', fg: '#5d5d5a' },
};

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / (1000 * 60));
  if (mins < 5) return 'Now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const ACTION_VERB: Record<string, string> = {
  approve: 'approved',
  reject: 'rejected',
  suspend: 'suspended',
  reinstate: 'reinstated',
  view: 'looked up',
  invite: 'invited',
  remove: 'removed',
  edit: 'edited',
};

export default function TeamPage() {
  const [team, setTeam] = useState(MOCK_ADMIN_TEAM);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<AdminSubRole>('moderator');
  const [error, setError] = useState<string | null>(null);

  const handleInvite = () => {
    const trimmed = inviteEmail.trim();
    if (!trimmed) return;
    if (team.some((m) => m.email === trimmed)) {
      setError('This person is already on the team.');
      return;
    }
    setTeam((prev) => [
      ...prev,
      {
        id: `local-${Date.now()}`,
        full_name: trimmed.split('@')[0],
        email: trimmed,
        admin_sub_role: inviteRole,
        last_active: new Date().toISOString(),
        invited_by: 'you',
      },
    ]);
    setInviteEmail('');
    setError(null);
    setShowInvite(false);
  };

  const roleCounts = {
    super_admin: team.filter((m) => m.admin_sub_role === 'super_admin').length,
    moderator: team.filter((m) => m.admin_sub_role === 'moderator').length,
    support: team.filter((m) => m.admin_sub_role === 'support').length,
  };

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
              Team &amp; Permissions
            </h1>
            <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              {team.length} admin accounts
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowInvite((v) => !v)}
            className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
            style={{ background: '#1b7a3d' }}
          >
            {showInvite ? 'Cancel' : '+ Invite Team Member'}
          </button>
        </div>

        {showInvite && (
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-5 mb-6">
            <p className="text-[12.5px] text-[#8a8a85] mb-3" style={{ fontFamily: 'var(--font-inter)' }}>
              This platform has no self-registration for admins — the person must already have a Fernweh account.
            </p>
            <div className="flex items-end gap-3 flex-wrap">
              <div className="flex-1 min-w-[220px]">
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                  Email
                </label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@fernwehtravels.app"
                  className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                  style={{ fontFamily: 'var(--font-inter)' }}
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                  Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as AdminSubRole)}
                  className="bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                  style={{ fontFamily: 'var(--font-inter)' }}
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="moderator">Moderator</option>
                  <option value="support">Support</option>
                </select>
              </div>
              <button
                type="button"
                disabled={!inviteEmail.trim()}
                onClick={handleInvite}
                className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
                style={{ background: '#1b7a3d' }}
              >
                Invite
              </button>
            </div>
            {error && (
              <p className="text-[12.5px] text-[#b3432f] mt-2" style={{ fontFamily: 'var(--font-inter)' }}>
                {error}
              </p>
            )}
          </div>
        )}

        {/* Team members */}
        <div className="bg-white rounded-2xl border border-[#ede8dc] overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-[#ede8dc]">
            <h2 className="text-[15px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
              Team Members
            </h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#ede8dc]">
                {['Name', 'Role', 'Last Active', ''].map((h, i) => (
                  <th key={`${h}-${i}`} className="text-left px-6 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {team.map((member) => {
                const tone = ROLE_TONE[member.admin_sub_role];
                return (
                  <tr key={member.id} className="border-b border-[#f5f1e8] last:border-0 hover:bg-[#faf7f2] transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-[11px] shrink-0"
                          style={{ background: '#1b7a3d', fontFamily: 'var(--font-inter)' }}
                        >
                          {member.full_name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-[13.5px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                            {member.full_name}
                          </p>
                          <p className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className="text-[11.5px] font-bold px-2.5 py-1 rounded-full"
                        style={{ background: tone.bg, color: tone.fg, fontFamily: 'var(--font-inter)' }}
                      >
                        {ROLE_LABEL[member.admin_sub_role]}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-[13px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                      {timeAgo(member.last_active)}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        className="text-[12.5px] font-bold px-4 py-1.5 rounded-full cursor-pointer"
                        style={{ background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Audit log */}
        <div className="bg-white rounded-2xl border border-[#ede8dc] p-6 mb-6">
          <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
            Audit Log (recent)
          </h2>
          <div className="flex flex-col divide-y divide-[#ede8dc]">
            {MOCK_AUDIT_LOG.map((entry) => (
              <div key={entry.id} className="py-2.5">
                <p className="text-[13px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                  <strong>{entry.actor_name}</strong> {ACTION_VERB[entry.action] ?? entry.action} <strong>{entry.target_label}</strong>
                  {entry.reason && <span className="text-[#8a8a85]"> — &ldquo;{entry.reason}&rdquo;</span>}
                </p>
                <p className="text-[11.5px] text-[#8a8a85] mt-0.5" style={{ fontFamily: 'var(--font-inter)' }}>
                  {timeAgo(entry.created_at)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Roles summary */}
        <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
          <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
            Roles
          </h2>
          <div className="flex flex-col divide-y divide-[#ede8dc]">
            <div className="py-3 flex items-center justify-between">
              <div>
                <p className="text-[13.5px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>Super Admin</p>
                <p className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>Full access, incl. managing other admins</p>
              </div>
              <span className="text-[11.5px] font-bold px-2.5 py-1 rounded-full" style={{ background: '#f5f1e8', color: '#5d5d5a' }}>
                {roleCounts.super_admin} user{roleCounts.super_admin === 1 ? '' : 's'}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <div>
                <p className="text-[13.5px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>Moderator</p>
                <p className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>Verification queue + reviews moderation</p>
              </div>
              <span className="text-[11.5px] font-bold px-2.5 py-1 rounded-full" style={{ background: '#f5f1e8', color: '#5d5d5a' }}>
                {roleCounts.moderator} user{roleCounts.moderator === 1 ? '' : 's'}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <div>
                <p className="text-[13.5px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>Support</p>
                <p className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>Read-only + user lookup</p>
              </div>
              <span className="text-[11.5px] font-bold px-2.5 py-1 rounded-full" style={{ background: '#f5f1e8', color: '#5d5d5a' }}>
                {roleCounts.support} user{roleCounts.support === 1 ? '' : 's'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
