'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import RowActionsMenu from '@/components/RowActionsMenu';
import Avatar from '@/components/Avatar';
import * as adminApi from '@/lib/admin-api';
import { useAuth } from '@/lib/auth-context';
import type { AdminAccount, AdminSubRole, AuditLogEntry } from '@/types/admin';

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

export default function TeamPage() {
  const { user: currentUser } = useAuth();
  const [team, setTeam] = useState<AdminAccount[]>([]);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePhone, setInvitePhone] = useState('');
  const [invitePassword, setInvitePassword] = useState('');
  const [inviteRole, setInviteRole] = useState<AdminSubRole>('moderator');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const refresh = () => {
    Promise.all([adminApi.listAdminTeam(), adminApi.getAuditLog({ limit: 10 })]).then(([members, audit]) => {
      setTeam(members);
      setAuditLog(audit.data);
      setLoading(false);
    });
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleInvite = async () => {
    if (!inviteName.trim() || !inviteEmail.trim() || !invitePhone.trim() || invitePassword.length < 8) {
      setError('Fill in every field — password must be at least 8 characters.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await adminApi.createAdminUser({
        full_name: inviteName.trim(),
        email: inviteEmail.trim(),
        phone_number: invitePhone.trim(),
        password: invitePassword,
        admin_sub_role: inviteRole,
      });
      setInviteName('');
      setInviteEmail('');
      setInvitePhone('');
      setInvitePassword('');
      setShowInvite(false);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create admin.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangeRole = async (member: AdminAccount, role: AdminSubRole) => {
    try {
      await adminApi.changeAdminRole(member.id, role);
      refresh();
      showToast(`${member.full_name ?? member.email} is now ${ROLE_LABEL[role]}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to change role.');
    }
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
            {showInvite ? 'Cancel' : '+ Create Admin Account'}
          </button>
        </div>

        {showInvite && (
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-5 mb-6">
            <p className="text-[12.5px] text-[#8a8a85] mb-3" style={{ fontFamily: 'var(--font-inter)' }}>
              Creates a brand-new admin account directly — no email confirmation needed, since you&apos;re vouching for it.
            </p>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                  style={{ fontFamily: 'var(--font-inter)' }}
                />
              </div>
              <div>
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
                  Phone
                </label>
                <input
                  type="text"
                  value={invitePhone}
                  onChange={(e) => setInvitePhone(e.target.value)}
                  placeholder="+923001234567"
                  className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                  style={{ fontFamily: 'var(--font-inter)' }}
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                  Temporary Password
                </label>
                <input
                  type="password"
                  value={invitePassword}
                  onChange={(e) => setInvitePassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                  style={{ fontFamily: 'var(--font-inter)' }}
                />
              </div>
            </div>
            <div className="flex items-end gap-3 flex-wrap">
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
                disabled={saving}
                onClick={handleInvite}
                className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
                style={{ background: '#1b7a3d' }}
              >
                {saving ? 'Creating…' : 'Create Account'}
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
              {loading && (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && team.map((member) => {
                const tone = member.admin_sub_role ? ROLE_TONE[member.admin_sub_role] : { bg: '#f5f1e8', fg: '#8a8a85' };
                return (
                  <tr key={member.id} className="border-b border-[#f5f1e8] last:border-0 hover:bg-[#faf7f2] transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={member.full_name ?? member.email} photoUrl={member.profile_photo_url} size={32} fontSize={11} />
                        <div>
                          <p className="text-[13.5px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                            {member.full_name ?? 'Unnamed'}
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
                        {member.admin_sub_role ? ROLE_LABEL[member.admin_sub_role] : 'Unassigned'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-[13px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                      {member.last_active ? timeAgo(member.last_active) : 'Never'}
                    </td>
                    <td className="px-6 py-3 text-right">
                      {member.id === currentUser?.id ? (
                        <span className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                          You
                        </span>
                      ) : (
                        <RowActionsMenu
                          actions={(['super_admin', 'moderator', 'support'] as AdminSubRole[])
                            .filter((role) => role !== member.admin_sub_role)
                            .map((role) => ({
                              label: `Make ${ROLE_LABEL[role]}`,
                              onClick: () => handleChangeRole(member, role),
                            }))}
                        />
                      )}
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
            {auditLog.length === 0 && (
              <p className="text-[13.5px] text-[#8a8a85] py-2" style={{ fontFamily: 'var(--font-inter)' }}>
                No admin activity yet.
              </p>
            )}
            {auditLog.map((entry) => {
              const { verb, label } = describeEntry(entry);
              return (
                <div key={entry.id} className="py-2.5">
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
