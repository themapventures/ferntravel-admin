'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import StatusPill from '@/components/StatusPill';
import { MOCK_OPERATORS } from '@/lib/mock-data';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-4">
      <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1" style={{ fontFamily: 'var(--font-inter)' }}>
        {label}
      </p>
      <p className="text-[14px] text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
        {value || '—'}
      </p>
    </div>
  );
}

export default function OperatorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const operator = MOCK_OPERATORS.find((o) => o.id === params.id);

  const [rejecting, setRejecting] = useState(false);
  const [suspending, setSuspending] = useState(false);
  const [reason, setReason] = useState('');

  if (!operator) {
    return (
      <AdminLayout>
        <div className="px-6 md:px-10 py-8">
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            Operator not found.
          </p>
          <Link href="/operators" className="text-[13px] font-semibold text-[#1b7a3d]">
            &larr; Back to operators
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const isPending = operator.verification_status === 'pending';
  const isApproved = operator.verification_status === 'approved';
  const isSuspended = operator.verification_status === 'suspended';

  const handleApprove = () => router.push('/operators');
  const handleReject = () => {
    if (!reason.trim()) return;
    router.push('/operators');
  };
  const handleSuspend = () => {
    if (!reason.trim()) return;
    router.push('/operators');
  };
  const handleReinstate = () => router.push('/operators');

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <Link href="/operators" className="text-[12.5px] font-semibold text-[#8a8a85] hover:text-[#3d3229] transition-colors" style={{ fontFamily: 'var(--font-inter)' }}>
              &larr; Operators
            </Link>
            <div className="flex items-center gap-3 mt-1">
              <h1 className="text-[24px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                {operator.operator_name}
              </h1>
              <StatusPill status={operator.verification_status} />
            </div>
          </div>

          <div className="flex gap-2">
            {isPending && (
              <>
                <button
                  type="button"
                  onClick={() => setRejecting((v) => !v)}
                  className="px-5 py-2.5 rounded-full text-[13px] font-bold border transition-colors cursor-pointer"
                  style={{ borderColor: '#f28b6b', color: '#b3432f', background: rejecting ? '#fbe8e6' : '#fff' }}
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={handleApprove}
                  className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
                  style={{ background: '#1b7a3d' }}
                >
                  Approve
                </button>
              </>
            )}
            {isApproved && (
              <button
                type="button"
                onClick={() => setSuspending((v) => !v)}
                className="px-5 py-2.5 rounded-full text-[13px] font-bold border transition-colors cursor-pointer"
                style={{ borderColor: '#f28b6b', color: '#b3432f', background: suspending ? '#fbe8e6' : '#fff' }}
              >
                Suspend
              </button>
            )}
            {isSuspended && (
              <button
                type="button"
                onClick={handleReinstate}
                className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
                style={{ background: '#1b7a3d' }}
              >
                Reinstate
              </button>
            )}
          </div>
        </div>

        {rejecting && (
          <div className="bg-white rounded-2xl border border-[#f28b6b] p-5 mb-6">
            <label className="block text-[12.5px] font-bold text-[#3d3229] mb-2" style={{ fontFamily: 'var(--font-inter)' }}>
              Rejection reason <span className="text-[#b3432f]">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Sent back to the applicant."
              className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-3 text-[13.5px] text-[#3d3229] outline-none focus:border-[#b3432f] transition-colors resize-none mb-3"
              style={{ fontFamily: 'var(--font-inter)' }}
            />
            <button
              type="button"
              disabled={!reason.trim()}
              onClick={handleReject}
              className="px-5 py-2 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
              style={{ background: '#b3432f' }}
            >
              Confirm Rejection
            </button>
          </div>
        )}

        {suspending && (
          <div className="bg-white rounded-2xl border border-[#f28b6b] p-5 mb-6">
            <label className="block text-[12.5px] font-bold text-[#3d3229] mb-2" style={{ fontFamily: 'var(--font-inter)' }}>
              Suspension reason <span className="text-[#b3432f]">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Logged for the audit trail."
              className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-3 text-[13.5px] text-[#3d3229] outline-none focus:border-[#b3432f] transition-colors resize-none mb-3"
              style={{ fontFamily: 'var(--font-inter)' }}
            />
            <button
              type="button"
              disabled={!reason.trim()}
              onClick={handleSuspend}
              className="px-5 py-2 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
              style={{ background: '#b3432f' }}
            >
              Confirm Suspension
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Business info */}
            <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
              <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
                Business Info
              </h2>
              <InfoRow label="Bio" value={operator.bio ?? ''} />
              <div className="grid grid-cols-2 gap-4">
                <InfoRow label="Region" value={operator.region ?? ''} />
                <InfoRow label="Service Region" value={operator.service_region ?? ''} />
              </div>
            </div>

            {/* Documents (pending only, per spec) */}
            {isPending && (
              <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
                <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
                  License &amp; Certification Documents
                </h2>
                <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                  No documents uploaded for this placeholder record.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {/* Stats — approved/suspended only */}
            {!isPending && (
              <>
                <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
                  <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                    Tours Completed
                  </p>
                  <p className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                    {operator.total_tours_completed}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
                  <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                    Passengers Taken
                  </p>
                  <p className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                    {operator.total_passengers_taken}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
                  <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                    Rating
                  </p>
                  <p className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                    {operator.rating_avg > 0 ? `${operator.rating_avg} ★` : '—'}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
