'use client';

import { useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

// Wraps only the main content area (see AdminLayout) — never the sidebar, which should stay
// completely still across navigation. Tuned for a soft, "butter" feel: a longer duration than
// a typical UI micro-interaction, but with sine easing (no snap on either end) so it never
// reads as slow, just smooth.
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.38, ease: 'sine.out' },
      );
    },
    { dependencies: [pathname] },
  );

  return <div ref={containerRef}>{children}</div>;
}
