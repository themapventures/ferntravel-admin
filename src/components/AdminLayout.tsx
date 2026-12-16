'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useRequireAuth } from '@/lib/use-require-auth';
import { useAuth } from '@/lib/auth-context';
import * as adminApi from '@/lib/admin-api';
import PageTransition from './PageTransition';
import Avatar from './Avatar';

interface NavItem {
  label: string;
  href: string;
  enabled: boolean;
  badge?: number;
}

function useSidebarBadges() {
  const [pendingTrails, setPendingTrails] = useState(0);
  const [pendingOperators, setPendingOperators] = useState(0);
  const [flaggedReviews, setFlaggedReviews] = useState(0);

  useEffect(() => {
    let active = true;
    adminApi.getAdminStats().then((s) => {
      if (!active) return;
      setPendingTrails(s.pending_trail_verifications);
      setPendingOperators(s.pending_operator_verifications);
    });
    adminApi.listFlaggedReviews().then((rows) => {
      if (active) setFlaggedReviews(rows.length);
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return { pendingTrails, pendingOperators, flaggedReviews };
}

const PLATFORM_ITEMS: NavItem[] = [
  { label: 'Analytics', href: '/analytics', enabled: true },
  { label: 'Spatial Analysis', href: '/spatial', enabled: true },
  { label: 'Team & Permissions', href: '/team', enabled: true },
  { label: 'Settings', href: '/settings', enabled: true },
];

function DashboardIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}

function QueueIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}

function OperatorsIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ReviewsIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function CategoriesIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41 11 3.83A2 2 0 0 0 9.59 3.2L3 3v6.59a2 2 0 0 0 .59 1.41l9.58 9.59a2 2 0 0 0 2.82 0l4.6-4.6a2 2 0 0 0 0-2.82z" />
      <circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function AnalyticsIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M7 15v3M12 10v8M17 6v12" />
    </svg>
  );
}

function SpatialIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z" />
      <path d="M8 2v16M16 6v16" />
    </svg>
  );
}

function TeamIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10z" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

const ICONS: Record<string, () => React.ReactNode> = {
  Dashboard: DashboardIcon,
  'Verification Queue': QueueIcon,
  Operators: OperatorsIcon,
  Users: UsersIcon,
  'Reviews & Moderation': ReviewsIcon,
  Categories: CategoriesIcon,
  Analytics: AnalyticsIcon,
  'Spatial Analysis': SpatialIcon,
  'Team & Permissions': TeamIcon,
  Settings: SettingsIcon,
};

function NavGroup({ label, items, pathname }: { label: string; items: NavItem[]; pathname: string }) {
  return (
    <div className="mb-5">
      <p
        className="px-4 mb-1.5 text-[10.5px] font-bold uppercase tracking-wider"
        style={{ color: 'rgba(255,255,255,0.55)', fontFamily: 'var(--font-inter)' }}
      >
        {label}
      </p>
      <nav className="flex flex-col gap-0.5">
        {items.map((item) => {
          const isActive = pathname === item.href;
          const Icon = ICONS[item.label];
          if (!item.enabled) {
            return (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl cursor-not-allowed"
                style={{ color: 'rgba(255,255,255,0.42)' }}
                title="Coming soon"
              >
                <span className="flex items-center gap-3">
                  <Icon />
                  <span className="text-[13.5px] font-medium" style={{ fontFamily: 'var(--font-inter)' }}>
                    {item.label}
                  </span>
                </span>
              </div>
            );
          }
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl transition-colors"
              style={
                isActive
                  ? { background: '#f2a93b', color: '#1a1a1a' }
                  : { color: 'rgba(255,255,255,0.82)' }
              }
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.10)';
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = 'transparent';
              }}
            >
              <span className="flex items-center gap-3">
                <Icon />
                <span className="text-[13.5px] font-semibold" style={{ fontFamily: 'var(--font-inter)' }}>
                  {item.label}
                </span>
              </span>
              {!!item.badge && (
                <span
                  className="min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center"
                  style={{
                    background: isActive ? 'rgba(26,26,26,0.2)' : '#f2a93b',
                    color: isActive ? '#1a1a1a' : '#1a1a1a',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

const ROLE_LABEL: Record<string, string> = {
  super_admin: 'Super Admin',
  moderator: 'Moderator',
  support: 'Support',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useRequireAuth();
  const { signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const badges = useSidebarBadges();

  const operationsItems: NavItem[] = [
    { label: 'Dashboard', href: '/', enabled: true },
    { label: 'Verification Queue', href: '/verification', enabled: true, badge: badges.pendingTrails },
    { label: 'Operators', href: '/operators', enabled: true, badge: badges.pendingOperators },
    { label: 'Users', href: '/users', enabled: true },
    { label: 'Reviews & Moderation', href: '/reviews', enabled: true, badge: badges.flaggedReviews },
    { label: 'Categories', href: '/categories', enabled: true },
  ];

  if (loading || !user) {
    return (
      <main className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
        <p className="text-[#8a8a85] text-[15px]" style={{ fontFamily: 'var(--font-inter)' }}>
          Loading…
        </p>
      </main>
    );
  }

  const roleLabel = user.role === 'developer'
    ? 'Developer'
    : ROLE_LABEL[user.admin_sub_role ?? ''] ?? 'Admin';

  return (
    <div className="min-h-screen bg-[#faf7f2] flex">
      {/* Sidebar */}
      <aside
        className="hidden md:flex w-[280px] shrink-0 flex-col h-screen sticky top-0"
        style={{ background: '#146030' }}
      >
        <div className="flex items-center gap-2.5 px-5 py-5">
          <Image src="/assets/logo-nav.png" alt="Fernweh logo" width={26} height={24} className="object-contain" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-white text-[16px] font-black tracking-[0.03em]" style={{ fontFamily: 'var(--font-poppins)' }}>
              Fernweh
            </span>
            <span
              className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{ color: 'rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.1)' }}
            >
              Admin
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pt-3">
          <NavGroup label="Operations" items={operationsItems} pathname={pathname} />
          <NavGroup label="Platform" items={PLATFORM_ITEMS} pathname={pathname} />
        </div>

        <div className="px-3 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <Link href="/settings" className="flex items-center gap-3 px-2 py-2 rounded-lg transition-colors hover:bg-white/5">
            <Avatar name={user.full_name ?? user.email} photoUrl={user.profile_photo_url} size={36} />
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-white truncate" style={{ fontFamily: 'var(--font-inter)' }}>
                {user.full_name ?? user.email}
              </p>
              <p className="text-[11px] font-semibold" style={{ color: '#f2a93b', fontFamily: 'var(--font-inter)' }}>
                {roleLabel}
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => signOut().then(() => router.push('/login'))}
            className="w-full text-left px-2 py-2 mt-1 text-[13px] font-medium rounded-lg transition-colors cursor-pointer"
            style={{ color: '#f28b6b' }}
          >
            Log Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <PageTransition>{children}</PageTransition>
      </div>
    </div>
  );
}
