const STATUS_STYLES: Record<string, { bg: string; fg: string; label: string }> = {
  pending: { bg: '#fdf0dd', fg: '#c07a1c', label: 'Pending' },
  approved: { bg: '#e8f2ec', fg: '#146030', label: 'Approved' },
  rejected: { bg: '#fbe8e6', fg: '#b3432f', label: 'Rejected' },
  suspended: { bg: '#fbe8e6', fg: '#b3432f', label: 'Suspended' },
};

export default function StatusPill({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? { bg: '#f5f1e8', fg: '#8a8a85', label: status };
  return (
    <span
      className="inline-block px-2.5 py-1 rounded-full text-[11.5px] font-bold"
      style={{ background: style.bg, color: style.fg, fontFamily: 'var(--font-inter)' }}
    >
      {style.label}
    </span>
  );
}
