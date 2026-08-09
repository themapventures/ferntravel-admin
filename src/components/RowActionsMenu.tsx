'use client';

import { useEffect, useRef, useState } from 'react';

export interface RowAction {
  label: string;
  onClick: () => void;
  tone?: 'default' | 'danger';
}

export default function RowActionsMenu({ actions }: { actions: RowAction[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open actions menu"
        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#f5f1e8] transition-colors cursor-pointer"
        style={{ color: '#3d3229' }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1 w-[200px] bg-white rounded-xl shadow-[0px_8px_24px_0px_rgba(0,0,0,0.15)] border border-[#ede8dc] overflow-hidden z-30"
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => {
                setOpen(false);
                action.onClick();
              }}
              className="w-full text-left px-4 py-2.5 text-[13px] font-medium hover:bg-[#f5f1e8] transition-colors cursor-pointer"
              style={{
                color: action.tone === 'danger' ? '#b3432f' : '#3d3229',
                fontFamily: 'var(--font-inter)',
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
