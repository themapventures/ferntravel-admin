'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import PinMap from '@/components/PinMap';
import { MOCK_TRAILS } from '@/lib/mock-data';

function Field({ label, value, editable, onChange }: { label: string; value: string; editable: boolean; onChange: (v: string) => void }) {
  return (
    <div className="mb-4">
      <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
        {label}
      </label>
      {editable ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
          style={{ fontFamily: 'var(--font-inter)' }}
        />
      ) : (
        <p className="text-[14px] text-[#3d3229] bg-[#faf7f2] border border-[#ede8dc] rounded-xl px-4 py-2.5" style={{ fontFamily: 'var(--font-inter)' }}>
          {value || '—'}
        </p>
      )}
    </div>
  );
}

export default function ReviewSubmissionPage() {
  const params = useParams();
  const router = useRouter();
  const trail = MOCK_TRAILS.find((t) => t.id === params.id);

  const [editing, setEditing] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [name, setName] = useState(trail?.name ?? '');
  const [length, setLength] = useState(trail?.length_distance ?? '');
  const [difficulty, setDifficulty] = useState(trail?.difficulty_level ?? '');
  const [route, setRoute] = useState(trail?.route_from_islamabad_lahore ?? '');
  const [description, setDescription] = useState(trail?.description ?? '');
  const [lat, setLat] = useState(String(trail?.coordinates.lat ?? ''));
  const [lng, setLng] = useState(String(trail?.coordinates.lng ?? ''));

  if (!trail) {
    return (
      <AdminLayout>
        <div className="px-6 md:px-10 py-8">
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            Submission not found.
          </p>
          <Link href="/verification" className="text-[13px] font-semibold text-[#1b7a3d]">
            &larr; Back to queue
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const handleApprove = () => {
    // Placeholder — no backend call yet, per instruction.
    router.push('/verification');
  };

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    // Placeholder — no backend call yet, per instruction.
    router.push('/verification');
  };

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <Link href="/verification" className="text-[12.5px] font-semibold text-[#8a8a85] hover:text-[#3d3229] transition-colors" style={{ fontFamily: 'var(--font-inter)' }}>
              &larr; Review Submission
            </Link>
            <h1 className="text-[24px] font-bold text-[#3d3229] mt-1" style={{ fontFamily: 'var(--font-poppins)' }}>
              {trail.name} <span className="text-[15px] font-normal text-[#8a8a85] capitalize">· {trail.type}</span>
            </h1>
          </div>
          <div className="flex gap-2">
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
              onClick={() => setEditing((v) => !v)}
              className="px-5 py-2.5 rounded-full text-[13px] font-bold border transition-colors cursor-pointer"
              style={{ borderColor: '#ede8dc', color: '#3d3229', background: editing ? '#f5f1e8' : '#fff' }}
            >
              {editing ? 'Done Editing' : 'Edit'}
            </button>
            <button
              type="button"
              onClick={handleApprove}
              className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
              style={{ background: '#1b7a3d' }}
            >
              Approve
            </button>
          </div>
        </div>

        {rejecting && (
          <div className="bg-white rounded-2xl border border-[#f28b6b] p-5 mb-6">
            <label className="block text-[12.5px] font-bold text-[#3d3229] mb-2" style={{ fontFamily: 'var(--font-inter)' }}>
              Rejection reason <span className="text-[#b3432f]">*</span>
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="This is sent back to the submitter — be specific about what needs to change."
              rows={3}
              className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-3 text-[13.5px] text-[#3d3229] outline-none focus:border-[#b3432f] transition-colors resize-none mb-3"
              style={{ fontFamily: 'var(--font-inter)' }}
            />
            <button
              type="button"
              disabled={!rejectReason.trim()}
              onClick={handleReject}
              className="px-5 py-2 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
              style={{ background: '#b3432f' }}
            >
              Confirm Rejection
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Submitted details */}
            <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
              <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
                Submitted Details
              </h2>
              <Field label="Name" value={name} editable={editing} onChange={setName} />
              <div className="mb-4">
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                  Type
                </label>
                <p className="text-[14px] text-[#3d3229] bg-[#faf7f2] border border-[#ede8dc] rounded-xl px-4 py-2.5 capitalize" style={{ fontFamily: 'var(--font-inter)' }}>
                  {trail.type}
                </p>
              </div>
              {trail.type === 'trail' && (
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Length" value={length ?? ''} editable={editing} onChange={setLength} />
                  <div className="mb-4">
                    <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                      Difficulty
                    </label>
                    {editing ? (
                      <select
                        value={difficulty ?? ''}
                        onChange={(e) => setDifficulty(e.target.value as 'easy' | 'moderate' | 'hard')}
                        className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors capitalize"
                        style={{ fontFamily: 'var(--font-inter)' }}
                      >
                        <option value="easy">Easy</option>
                        <option value="moderate">Moderate</option>
                        <option value="hard">Hard</option>
                      </select>
                    ) : (
                      <p className="text-[14px] text-[#3d3229] bg-[#faf7f2] border border-[#ede8dc] rounded-xl px-4 py-2.5 capitalize" style={{ fontFamily: 'var(--font-inter)' }}>
                        {difficulty || '—'}
                      </p>
                    )}
                  </div>
                </div>
              )}
              <Field label="Route from Islamabad/Lahore" value={route ?? ''} editable={editing} onChange={setRoute} />
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                  Description
                </label>
                {editing ? (
                  <textarea
                    value={description ?? ''}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors resize-none"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  />
                ) : (
                  <p className="text-[14px] text-[#3d3229] bg-[#faf7f2] border border-[#ede8dc] rounded-xl px-4 py-2.5 leading-relaxed" style={{ fontFamily: 'var(--font-inter)' }}>
                    {description || '—'}
                  </p>
                )}
              </div>
            </div>

            {/* Pin location */}
            <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[15px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                  Pin Location
                </h2>
                {editing && (
                  <span className="text-[11.5px] font-semibold text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    Drag the pin to correct it
                  </span>
                )}
              </div>
              <div className="mb-4">
                <PinMap
                  lat={Number(lat) || trail.coordinates.lat}
                  lng={Number(lng) || trail.coordinates.lng}
                  height={260}
                  onChange={
                    editing
                      ? (coords) => {
                          setLat(coords.lat.toFixed(6));
                          setLng(coords.lng.toFixed(6));
                        }
                      : undefined
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Latitude" value={lat} editable={editing} onChange={setLat} />
                <Field label="Longitude" value={lng} editable={editing} onChange={setLng} />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {/* Photos */}
            <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
              <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
                Photos
              </h2>
              {trail.photos.length === 0 ? (
                <p className="text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                  No photos submitted.
                </p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {trail.photos.map((url, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={url} alt="" className="w-24 h-24 object-cover rounded-xl" />
                  ))}
                </div>
              )}
            </div>

            {/* Submitter info */}
            <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
              <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
                Submitter
              </h2>
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-full text-white flex items-center justify-center font-bold text-[13px] shrink-0"
                  style={{ background: '#1b7a3d', fontFamily: 'var(--font-inter)' }}
                >
                  {trail.uploaded_by_name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {trail.uploaded_by_name}
                  </p>
                  <p className="text-[12.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {trail.submitter_approved_count === 0
                      ? 'First submission — no prior track record'
                      : `${trail.submitter_approved_count} previously approved submissions`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
