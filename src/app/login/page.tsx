'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import AuthLayout from '@/components/auth/AuthLayout';
import AuthCard from '@/components/auth/AuthCard';
import AuthInput from '@/components/auth/AuthInput';
import { useAuth } from '@/lib/auth-context';

function CheckIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function EyeOpen() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOff() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { signInWithPassword } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const checkRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!success || !cardRef.current || !checkRef.current) return;
      const tl = gsap.timeline({
        onComplete: () => router.push('/'),
      });
      // Form contents fade out while a success check scales in over the same spot — a
      // quick, legible "you're in" beat instead of an instant jump to the dashboard.
      tl.to(cardRef.current, { opacity: 0, duration: 0.18, ease: 'power1.out' })
        .fromTo(
          checkRef.current,
          { scale: 0.4, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(2.2)' },
        )
        .to(checkRef.current, { opacity: 0, duration: 0.18, ease: 'power1.in' }, '+=0.35');
    },
    { dependencies: [success] },
  );

  const handleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithPassword(email, password);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign in.');
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      headline={
        <>
          Run the platform
          <br />
          with{' '}
          <span style={{ color: '#f2a93b' }}>clarity</span>
        </>
      }
      subtext="Verify operators, moderate reviews, and keep Fernweh Travels running smoothly."
    >
      <AuthCard>
        <div ref={cardRef} className="relative">
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <Image src="/assets/logo-nav.png" alt="Fernweh" width={64} height={58} className="object-contain" />
        </div>

        {/* Heading */}
        <div className="mb-4.5 text-center">
          <h2
            className="text-white text-[22px] font-bold mb-1"
            style={{ fontFamily: 'var(--font-poppins), sans-serif' }}
          >
            Admin sign in
          </h2>
          <p className="text-[13px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Restricted to Fernweh team accounts
          </p>
        </div>

        {/* Fields */}
        <AuthInput
          id="login-email"
          label="Email"
          type="email"
          placeholder="you@fernwehtravels.app"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleLogin();
          }}
        />

        <AuthInput
          id="login-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleLogin();
          }}
          rightSlot={
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((p) => !p)}
              style={{ color: 'rgba(255,255,255,0.4)' }}
              className="hover:text-white/70 transition-colors"
            >
              {showPassword ? <EyeOff /> : <EyeOpen />}
            </button>
          }
        />

        {error && (
          <p className="text-[13px] mb-3 mt-1" style={{ color: '#f28b6b', fontFamily: 'var(--font-inter)' }}>
            {error}
          </p>
        )}

        {/* Primary CTA */}
        <button
          id="login-submit"
          type="button"
          disabled={submitting}
          onClick={handleLogin}
          className="w-full rounded-full py-3 text-[15px] font-bold transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-60 mt-3"
          style={{
            background: '#f2a93b',
            color: '#1a1a1a',
            fontFamily: 'var(--font-poppins), sans-serif',
          }}
        >
          {submitting ? 'Signing in…' : 'Sign In'}
        </button>

        <p
          className="text-center text-[12px] mt-4"
          style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-inter)' }}
        >
          No admin accounts are created here. Contact a super admin if you need access.
        </p>
        </div>

        {success && (
          <div
            ref={checkRef}
            className="absolute inset-0 flex items-center justify-center opacity-0"
          >
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: '#f2a93b' }}>
              <CheckIcon />
            </div>
          </div>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
