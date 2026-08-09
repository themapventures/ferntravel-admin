'use client';

import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { MOCK_FLAGGED_REVIEWS } from '@/lib/mock-data';
import type { FlaggedReview } from '@/types/admin';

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

function ReviewCard({ review, onDecide }: { review: FlaggedReview; onDecide: (id: string) => void }) {
  return (
    <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-[13.5px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
            {review.reviewer_name}
          </p>
          <p className="text-[12px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            on <strong>{review.target_label}</strong> · {new Date(review.created_at).toLocaleDateString()}
          </p>
        </div>
        <Stars rating={review.rating} />
      </div>

      <p className="text-[14px] text-[#3d3229] leading-relaxed my-3" style={{ fontFamily: 'var(--font-inter)' }}>
        {review.comment}
      </p>

      <div className="bg-[#fbe8e6] rounded-xl px-4 py-3 mb-4">
        <p className="text-[12px] font-bold text-[#b3432f] mb-0.5" style={{ fontFamily: 'var(--font-inter)' }}>
          Flagged by {review.flagged_by_name ?? 'automated signal'}
        </p>
        <p className="text-[12.5px] text-[#8a4a41]" style={{ fontFamily: 'var(--font-inter)' }}>
          {review.flagged_reason ?? 'No reason given'}
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onDecide(review.id)}
          className="px-4 py-2 rounded-full text-[12.5px] font-bold text-white cursor-pointer"
          style={{ background: '#1b7a3d' }}
        >
          Approve (Keep)
        </button>
        <button
          type="button"
          onClick={() => onDecide(review.id)}
          className="px-4 py-2 rounded-full text-[12.5px] font-bold cursor-pointer"
          style={{ background: '#fff', color: '#b3432f', border: '1px solid #f28b6b' }}
        >
          Remove
        </button>
      </div>
    </div>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState(MOCK_FLAGGED_REVIEWS);

  const handleDecide = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="mb-6">
          <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
            Reviews &amp; Moderation
          </h1>
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            {reviews.length} flagged review{reviews.length === 1 ? '' : 's'} awaiting a decision
          </p>
        </div>

        {reviews.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-10 text-center">
            <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              Nothing flagged right now.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} onDecide={handleDecide} />
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
