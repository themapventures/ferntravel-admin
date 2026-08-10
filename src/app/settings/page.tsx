'use client';

import { useRef, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Avatar from '@/components/Avatar';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import * as adminApi from '@/lib/admin-api';

const ROLE_LABEL: Record<string, string> = {
  super_admin: 'Super Admin',
  moderator: 'Moderator',
  support: 'Support',
};

function Toast({ message }: { message: string }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-[#1a1a1a] text-white px-5 py-3 rounded-xl shadow-lg">
      <p className="text-[13.5px] font-semibold" style={{ fontFamily: 'var(--font-inter)' }}>
        {message}
      </p>
    </div>
  );
}

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  if (!user) return null;

  const roleLabel = user.role === 'developer' ? 'Developer' : ROLE_LABEL[user.admin_sub_role ?? ''] ?? 'Admin';

  const handleAvatarPick = () => fileInputRef.current?.click();

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('Please choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast('Image must be under 8MB.');
      return;
    }
    setUploadingAvatar(true);
    try {
      const { url } = await adminApi.uploadAvatar(file);
      await adminApi.updateOwnProfile({ profile_photo_url: url });
      await refreshUser();
      showToast('Profile photo updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to upload photo.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      setProfileError('Name cannot be empty.');
      return;
    }
    setSavingProfile(true);
    setProfileError(null);
    try {
      await adminApi.updateOwnProfile({ full_name: fullName.trim() });
      await refreshUser();
      showToast('Profile updated.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordError(null);
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }
    setChangingPassword(true);
    try {
      // Re-authenticate with the current password first so a hijacked/left-open session
      // can't have its password swapped by someone at the keyboard without knowing it.
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (reauthError) {
        setPasswordError('Current password is incorrect.');
        return;
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password changed.');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8 max-w-[720px]">
        <div className="mb-8">
          <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
            Settings
          </h1>
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            Manage your profile and account security
          </p>
        </div>

        {/* Profile */}
        <div className="bg-white rounded-2xl border border-[#ede8dc] p-6 mb-6">
          <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
            Profile
          </h2>

          <div className="flex items-center gap-4 mb-6">
            <Avatar name={user.full_name ?? user.email} photoUrl={user.profile_photo_url} size={64} fontSize={20} />
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={handleAvatarPick}
                className="px-4 py-2 rounded-full text-[13px] font-bold cursor-pointer disabled:opacity-50"
                style={{ background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }}
              >
                {uploadingAvatar ? 'Uploading…' : 'Change Photo'}
              </button>
              <p className="text-[11.5px] text-[#8a8a85] mt-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                JPEG, PNG, or WebP, up to 8MB.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                style={{ fontFamily: 'var(--font-inter)' }}
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                Email
              </label>
              <p className="text-[14px] text-[#8a8a85] bg-[#faf7f2] border border-[#ede8dc] rounded-xl px-4 py-2.5" style={{ fontFamily: 'var(--font-inter)' }}>
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className="text-[11.5px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: '#fdf0dd', color: '#c07a1c', fontFamily: 'var(--font-inter)' }}
            >
              {roleLabel}
            </span>
          </div>

          {profileError && (
            <p className="text-[13px] mt-3" style={{ color: '#b3432f', fontFamily: 'var(--font-inter)' }}>
              {profileError}
            </p>
          )}

          <button
            type="button"
            disabled={savingProfile}
            onClick={handleSaveProfile}
            className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50 mt-4"
            style={{ background: '#1b7a3d' }}
          >
            {savingProfile ? 'Saving…' : 'Save Changes'}
          </button>
        </div>

        {/* Password */}
        <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
          <h2 className="text-[15px] font-bold text-[#3d3229] mb-1" style={{ fontFamily: 'var(--font-poppins)' }}>
            Change Password
          </h2>
          <p className="text-[12.5px] text-[#8a8a85] mb-4" style={{ fontFamily: 'var(--font-inter)' }}>
            Confirm your current password to set a new one.
          </p>

          <div className="flex flex-col gap-3 mb-4">
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                style={{ fontFamily: 'var(--font-inter)' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                  style={{ fontFamily: 'var(--font-inter)' }}
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                  style={{ fontFamily: 'var(--font-inter)' }}
                />
              </div>
            </div>
          </div>

          {passwordError && (
            <p className="text-[13px] mb-3" style={{ color: '#b3432f', fontFamily: 'var(--font-inter)' }}>
              {passwordError}
            </p>
          )}

          <button
            type="button"
            disabled={changingPassword || !currentPassword || !newPassword || !confirmPassword}
            onClick={handleChangePassword}
            className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
            style={{ background: '#1b7a3d' }}
          >
            {changingPassword ? 'Changing…' : 'Change Password'}
          </button>
        </div>
      </div>

      {toast && <Toast message={toast} />}
    </AdminLayout>
  );
}
