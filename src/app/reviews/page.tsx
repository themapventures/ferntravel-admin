'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import * as adminApi from '@/lib/admin-api';
import { TRUST_SIGNAL_DEFS, type FlaggedReview } from '@/types/admin';

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i < rating ? '#f2a93b' : 'none'} stroke={i < rating ? '#f2a93b' : '#c8c2b0'} strokeWidth="2">
          <path d="m12 2 3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01z" />
        </svg>
      ))}
    </div>
  );
}

function trustTone(score: number) {
  if (score >= 70) return { bg: '#fbe8e6', fg: '#b3432f', label: 'High risk' };
  if (score >= 40) return { bg: '#fdf0dd', fg: '#c07a1c', label: 'Medium risk' };
  return { bg: '#f5f1e8', fg: '#5d5d5a', label: 'Low risk' };
}

function TrustScoreBadge({ score }: { score: number }) {
  const tone = trustTone(score);
  return (
    <div className="flex items-center gap-2 shrink-0">
      <div
        className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-[13px]"
        style={{ background: tone.bg, color: tone.fg, fontFamily: 'var(--font-inter)' }}
      >
        {score}
      </div>
      <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: tone.fg, fontFamily: 'var(--font-inter)' }}>
        {tone.label}
      </span>
    </div>
  );
}

function ReviewCard({ review, onDecide }: { review: FlaggedReview; onDecide: (id: string, action: 'keep' | 'remove') => void }) {
  return (
    <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-[13.5px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
              {review.reviewer_name}
            </p>
            {review.is_verified_booking ? (
              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full" style={{ background: '#e8f2ec', color: '#146030' }}>
                Verified Booking
              </span>
            ) : (
              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full" style={{ background: '#f5f1e8', color: '#8a8a85' }}>
                No Booking Found
              </span>
            )}
          </div>
          <p className="text-[12px] text-[#8a8a85] mt-0.5" style={{ fontFamily: 'var(--font-inter)' }}>
            {review.target_type === 'tour_operator' ? 'Operator review' : 'Trail/location review'} ·{' '}
            {new Date(review.created_at).toLocaleDateString()}
          </p>
        </div>
        <TrustScoreBadge score={review.trust_score} />
      </div>

      <Stars rating={review.rating} />

      <p className="text-[14px] text-[#3d3229] leading-relaxed my-3" style={{ fontFamily: 'var(--font-inter)' }}>
        {review.comment ?? <span className="text-[#8a8a85] italic">No comment left.</span>}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {review.signals.map((key) => (
          <span
            key={key}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
            style={{ background: '#fdf0dd', color: '#c07a1c', fontFamily: 'var(--font-inter)' }}
          >
            {TRUST_SIGNAL_DEFS[key].label}
          </span>
        ))}
      </div>

      {review.flagged_by_name && (
        <div className="bg-[#fbe8e6] rounded-xl px-4 py-3 mb-4">
          <p className="text-[12px] font-bold text-[#b3432f] mb-0.5" style={{ fontFamily: 'var(--font-inter)' }}>
            Flagged by {review.flagged_by_name}
          </p>
          <p className="text-[12.5px] text-[#8a4a41]" style={{ fontFamily: 'var(--font-inter)' }}>
            {review.flagged_reason}
          </p>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onDecide(review.id, 'keep')}
          className="px-4 py-2 rounded-full text-[12.5px] font-bold text-white cursor-pointer"
          style={{ background: '#1b7a3d' }}
        >
          Approve (Keep)
        </button>
        <button
          type="button"
          onClick={() => onDecide(review.id, 'remove')}
          className="px-4 py-2 rounded-full text-[12.5px] font-bold cursor-pointer"
          style={{ background: '#fff', color: '#b3432f', border: '1px solid #f28b6b' }}
        >
          Remove
        </button>
      </div>
    </div>
  );
}

type FilterKey = 'all' | 'flagged' | 'auto';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<FlaggedReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminApi.listFlaggedReviews().then((rows) => {
      if (active) {
        setReviews(rows);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleDecide = async (id: string, action: 'keep' | 'remove') => {
    try {
      await adminApi.moderateReview(id, action);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      showToast(action === 'keep' ? 'Review kept.' : 'Review removed.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to moderate review.');
    }
  };

  const filtered = reviews
    .filter((r) => filter === 'all' || (filter === 'flagged' ? r.flagged : !r.flagged))
    .sort((a, b) => b.trust_score - a.trust_score);

  const counts = {
    all: reviews.length,
    flagged: reviews.filter((r) => r.flagged).length,
    auto: reviews.filter((r) => !r.flagged).length,
  };

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="mb-6">
          <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
            Reviews &amp; Moderation
          </h1>
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            {reviews.length} review{reviews.length === 1 ? '' : 's'} awaiting a decision · sorted by risk
          </p>
        </div>

        <div className="flex gap-2 mb-5">
          {([
            { key: 'all', label: 'All' },
            { key: 'flagged', label: 'Operator-Flagged' },
            { key: 'auto', label: 'Auto-Detected' },
          ] as { key: FilterKey; label: string }[]).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className="px-4 py-2 rounded-full text-[13px] font-bold transition-colors cursor-pointer"
              style={
                filter === tab.key
                  ? { background: '#1b7a3d', color: '#fff' }
                  : { background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }
              }
            >
              {tab.label} ({counts[tab.key]})
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-10 text-center">
            <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              Loading…
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-10 text-center">
            <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              Nothing here right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filtered.map((r) => (
              <ReviewCard key={r.id} review={r} onDecide={handleDecide} />
            ))}
          </div>
        )}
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
