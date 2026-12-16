'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import AdminLayout from '@/components/AdminLayout';
import type { MapFocus } from '@/components/SpatialMap';
import * as adminApi from '@/lib/admin-api';
import type {
  BufferAnalysis,
  Catchment,
  SpatialHeatmap,
  SpatialHotspots,
  SpatialSource,
} from '@/lib/admin-api';

// mapbox-gl touches `window` on import, so keep it out of the server render.
const SpatialMap = dynamic(() => import('@/components/SpatialMap'), { ssr: false });

const RANGE_OPTIONS = [30, 90, 180, 365] as const;
const SOURCE_OPTIONS: { value: SpatialSource; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'live', label: 'Live' },
  { value: 'demo', label: 'Demo' },
];
const CELL_OPTIONS = [2, 5, 10] as const;

const inter = { fontFamily: 'var(--font-inter)' };
const poppins = { fontFamily: 'var(--font-poppins)' };

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : 'Request failed';
}

function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  format = (v) => String(v),
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  format?: (v: T) => string;
}) {
  return (
    <div className="flex rounded-full border border-[#ede8dc] bg-white p-1">
      {options.map((opt) => (
        <button
          key={String(opt)}
          type="button"
          onClick={() => onChange(opt)}
          className="px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition-colors cursor-pointer"
          style={value === opt ? { background: '#1b7a3d', color: '#fff', ...inter } : { color: '#3d3229', ...inter }}
        >
          {format(opt)}
        </button>
      ))}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2 px-3.5 py-2 rounded-full border text-[12.5px] font-bold cursor-pointer transition-colors"
      style={{
        borderColor: checked ? '#1b7a3d' : '#ede8dc',
        background: checked ? '#e8f3ec' : '#fff',
        color: checked ? '#146030' : '#8a8a85',
        ...inter,
      }}
    >
      <span
        className="w-3 h-3 rounded-sm border"
        style={{ background: checked ? '#1b7a3d' : 'transparent', borderColor: checked ? '#1b7a3d' : '#c8c2b0' }}
      />
      {label}
    </button>
  );
}

function MetricCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
      <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={inter}>
        {label}
      </p>
      <p className="text-[24px] font-bold text-[#3d3229]" style={poppins}>
        {value}
      </p>
      {hint && (
        <p className="text-[12px] text-[#8a8a85] mt-0.5" style={inter}>
          {hint}
        </p>
      )}
    </div>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
      <h2 className="text-[15px] font-bold text-[#3d3229]" style={poppins}>
        {title}
      </h2>
      {subtitle && (
        <p className="text-[12.5px] text-[#8a8a85] mb-4" style={inter}>
          {subtitle}
        </p>
      )}
      {children}
    </div>
  );
}

function Muted({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[13.5px] text-[#8a8a85] py-6 text-center" style={inter}>
      {children}
    </p>
  );
}

function HorizontalBars({ rows, color }: { rows: { label: string; value: number; sub?: string }[]; color: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="flex flex-col gap-2.5">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex justify-between text-[12.5px] mb-1" style={inter}>
            <span className="font-semibold text-[#3d3229]">{r.label}</span>
            <span className="text-[#8a8a85]">
              {r.value.toLocaleString()}
              {r.sub ? ` · ${r.sub}` : ''}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#f3efe6] overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{ width: `${(r.value / max) * 100}%`, background: color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

const KIND_LABEL: Record<string, string> = {
  trail: 'Trail',
  location: 'Location',
  tour: 'Tour',
  destination: 'Destination',
};

export default function SpatialAnalysisPage() {
  const [days, setDays] = useState<(typeof RANGE_OPTIONS)[number]>(180);
  const [source, setSource] = useState<SpatialSource>('all');
  const [cellKm, setCellKm] = useState<(typeof CELL_OPTIONS)[number]>(5);
  const [radiusDraft, setRadiusDraft] = useState(15);
  const [radiusKm, setRadiusKm] = useState(15);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);

  const [heatmap, setHeatmap] = useState<SpatialHeatmap | null>(null);
  const [hotspots, setHotspots] = useState<SpatialHotspots | null>(null);
  const [catchments, setCatchments] = useState<Catchment[] | null>(null);
  const [bufferCenter, setBufferCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [buffer, setBuffer] = useState<BufferAnalysis | null>(null);
  const [bufferLoading, setBufferLoading] = useState(false);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Commit the radius slider 300 ms after the admin stops dragging, not on every tick.
  useEffect(() => {
    const id = setTimeout(() => setRadiusKm(radiusDraft), 300);
    return () => clearTimeout(id);
  }, [radiusDraft]);

  useEffect(() => {
    let active = true;
    adminApi
      .spatialHeatmap({ days, source })
      .then((d) => active && setHeatmap(d))
      .catch((e) => active && setError(errorMessage(e)));
    return () => {
      active = false;
    };
  }, [days, source]);

  useEffect(() => {
    let active = true;
    adminApi
      .spatialHotspots({ days, source, cell_km: cellKm })
      .then((d) => active && setHotspots(d))
      .catch((e) => active && setError(errorMessage(e)));
    return () => {
      active = false;
    };
  }, [days, source, cellKm]);

  useEffect(() => {
    let active = true;
    adminApi
      .spatialCatchments({ days, source, radius_km: radiusKm, limit: 10 })
      .then((d) => active && setCatchments(d))
      .catch((e) => active && setError(errorMessage(e)));
    return () => {
      active = false;
    };
  }, [days, source, radiusKm]);

  useEffect(() => {
    if (!bufferCenter) return;
    let active = true;
    queueMicrotask(() => active && setBufferLoading(true));
    adminApi
      .spatialBuffer({ ...bufferCenter, radius_km: radiusKm, days, source })
      .then((d) => active && setBuffer(d))
      .catch((e) => active && setError(errorMessage(e)))
      .finally(() => active && setBufferLoading(false));
    return () => {
      active = false;
    };
  }, [bufferCenter, radiusKm, days, source]);

  const runBufferAt = useCallback((coords: { lat: number; lng: number }, fly = false) => {
    setBufferCenter(coords);
    if (fly) setFocus({ ...coords, zoom: 9, key: Date.now() });
  }, []);

  const handleMapClick = useCallback((coords: { lat: number; lng: number }) => runBufferAt(coords), [runBufferAt]);

  const topHotspots = hotspots?.features.slice(0, 8) ?? [];
  const top = topHotspots[0]?.properties;

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="mb-6">
          <h1 className="text-[26px] font-bold text-[#3d3229]" style={poppins}>
            Spatial Analysis
          </h1>
          <p className="text-[14px] text-[#8a8a85]" style={inter}>
            Where trips get booked: density heatmap, hexagon hotspots and buffer / catchment analysis
          </p>
        </div>

        {source !== 'live' && (
          <div
            className="mb-5 px-4 py-3 rounded-xl text-[13px] border"
            style={{ background: '#fff7e8', borderColor: '#f5d9a3', color: '#7a5a1c', ...inter }}
          >
            Includes <strong>demo bookings</strong> (migration 042, ~6,400 generated trips around 28 real destinations).
            Switch Source to <strong>Live</strong> to see only real bookings from tours that have coordinates.
          </div>
        )}

        {error && (
          <div
            className="mb-5 px-4 py-3 rounded-xl text-[13px] border flex justify-between gap-3"
            style={{ background: '#fdecea', borderColor: '#f5c2bc', color: '#8a2a1f', ...inter }}
          >
            <span>Couldn&apos;t load spatial data: {error}</span>
            <button type="button" className="font-bold cursor-pointer" onClick={() => setError(null)}>
              Dismiss
            </button>
          </div>
        )}

        <div className="flex items-center gap-3 flex-wrap mb-5">
          <Segmented options={RANGE_OPTIONS} value={days} onChange={setDays} format={(d) => `${d}d`} />
          <Segmented
            options={SOURCE_OPTIONS.map((o) => o.value)}
            value={source}
            onChange={setSource}
            format={(v) => SOURCE_OPTIONS.find((o) => o.value === v)!.label}
          />
          <Toggle label="Heatmap" checked={showHeatmap} onChange={setShowHeatmap} />
          <Toggle label="Hotspots" checked={showHotspots} onChange={setShowHotspots} />
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-semibold text-[#8a8a85]" style={inter}>
              Hex size
            </span>
            <Segmented options={CELL_OPTIONS} value={cellKm} onChange={setCellKm} format={(c) => `${c} km`} />
          </div>
          <label className="flex items-center gap-2.5 bg-white border border-[#ede8dc] rounded-full px-4 py-2">
            <span className="text-[12px] font-semibold text-[#8a8a85]" style={inter}>
              Buffer
            </span>
            <input
              type="range"
              min={1}
              max={100}
              step={1}
              value={radiusDraft}
              onChange={(e) => setRadiusDraft(Number(e.target.value))}
              className="w-32 accent-[#1b7a3d]"
            />
            <span className="text-[12.5px] font-bold text-[#3d3229] w-12 text-right" style={inter}>
              {radiusDraft} km
            </span>
          </label>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <MetricCard
            label="Active bookings"
            value={heatmap ? heatmap.summary.bookings.toLocaleString() : '—'}
            hint={`last ${days} days, excl. cancelled`}
          />
          <MetricCard label="Seats booked" value={heatmap ? heatmap.summary.seats.toLocaleString() : '—'} />
          <MetricCard
            label="Hotspot cells"
            value={hotspots ? String(hotspots.summary.cells) : '—'}
            hint={hotspots ? `${hotspots.summary.cell_area_km2} km² each` : undefined}
          />
          <MetricCard
            label="Top hotspot share"
            value={top?.share_pct != null ? `${top.share_pct}%` : '—'}
            hint={top?.top_destination ?? undefined}
          />
        </div>

        <div className="mb-6">
          <SpatialMap
            heatmap={heatmap}
            hotspots={hotspots}
            buffer={buffer}
            showHeatmap={showHeatmap}
            showHotspots={showHotspots}
            focus={focus}
            onMapClick={handleMapClick}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card title="Top booking hotspots" subtitle={`${cellKm} km hexagons ranked by bookings. Click one to analyse it.`}>
            {!hotspots ? (
              <Muted>Loading…</Muted>
            ) : topHotspots.length === 0 ? (
              <Muted>No bookings with a location in this window.</Muted>
            ) : (
              <ol className="flex flex-col gap-1">
                {topHotspots.map((f) => {
                  const p = f.properties;
                  return (
                    <li key={p.rank}>
                      <button
                        type="button"
                        onClick={() => runBufferAt({ lng: p.center[0], lat: p.center[1] }, true)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#faf7f2] cursor-pointer"
                      >
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0"
                          style={{ background: p.rank <= 3 ? '#f2a93b' : '#f3efe6', color: '#1a1a1a', ...inter }}
                        >
                          {p.rank}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-[13.5px] font-semibold text-[#3d3229] truncate" style={inter}>
                            {p.top_destination ?? 'Unnamed area'}
                          </span>
                          <span className="block text-[12px] text-[#8a8a85]" style={inter}>
                            {p.bookings.toLocaleString()} bookings · {p.seats.toLocaleString()} seats
                          </span>
                        </span>
                        <span className="text-[12.5px] font-bold text-[#1b7a3d]" style={inter}>
                          {p.share_pct ?? 0}%
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>

          <Card
            title="Buffer analysis"
            subtitle={
              buffer
                ? `${buffer.radius_km} km around ${buffer.center.lat.toFixed(4)}, ${buffer.center.lng.toFixed(4)}`
                : 'Click the map, a hotspot or a catchment to draw a buffer.'
            }
          >
            {!bufferCenter ? (
              <Muted>No buffer yet.</Muted>
            ) : !buffer ? (
              <Muted>Analysing…</Muted>
            ) : (
              <div className="flex flex-col gap-5" style={{ opacity: bufferLoading ? 0.55 : 1 }}>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ['Bookings inside', buffer.bookings.toLocaleString()],
                    ['Seats inside', buffer.seats.toLocaleString()],
                    ['Share of all bookings', `${buffer.share_of_period_pct}%`],
                    ['Per 100 km²', buffer.bookings_per_100km2.toLocaleString()],
                    ['Avg distance from centre', buffer.avg_distance_km != null ? `${buffer.avg_distance_km} km` : '—'],
                    ['Buffer area', `${buffer.area_km2.toLocaleString()} km²`],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-[#faf7f2] px-3 py-2.5">
                      <p className="text-[11px] font-semibold text-[#8a8a85]" style={inter}>
                        {label}
                      </p>
                      <p className="text-[16px] font-bold text-[#3d3229]" style={poppins}>
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <p className="text-[12px] font-bold text-[#3d3229] mb-2" style={inter}>
                    Distance decay (bookings per ring)
                  </p>
                  <HorizontalBars
                    color="#1b7a3d"
                    rows={buffer.rings.map((r) => ({ label: `${r.from_km}–${r.to_km} km`, value: r.bookings }))}
                  />
                </div>

                <div>
                  <p className="text-[12px] font-bold text-[#3d3229] mb-2" style={inter}>
                    Destinations booked inside
                  </p>
                  {buffer.destinations.length === 0 ? (
                    <p className="text-[12.5px] text-[#8a8a85]" style={inter}>
                      None.
                    </p>
                  ) : (
                    <HorizontalBars
                      color="#f2a93b"
                      rows={buffer.destinations.map((d) => ({ label: d.name, value: d.bookings, sub: `${d.seats} seats` }))}
                    />
                  )}
                </div>

                <div>
                  <p className="text-[12px] font-bold text-[#3d3229] mb-2" style={inter}>
                    Places inside ({buffer.places.length})
                  </p>
                  {buffer.places.length === 0 ? (
                    <p className="text-[12.5px] text-[#8a8a85]" style={inter}>
                      No trails, tours or destinations in this buffer.
                    </p>
                  ) : (
                    <ul className="flex flex-col divide-y divide-[#f3efe6]">
                      {buffer.places.map((p) => (
                        <li key={`${p.source}-${p.id}`} className="flex justify-between py-1.5 text-[12.5px]" style={inter}>
                          <span className="text-[#3d3229] font-semibold truncate pr-2">
                            {p.name}{' '}
                            <span className="text-[#8a8a85] font-normal">
                              · {KIND_LABEL[p.kind] ?? p.kind}
                              {p.source === 'demo' ? ' (demo)' : ''}
                            </span>
                          </span>
                          <span className="text-[#8a8a85] shrink-0">{p.distance_km} km</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </Card>

          <Card
            title="Catchment ranking"
            subtitle={`Bookings within ${radiusKm} km of each place. Catchments overlap, so totals aren't additive.`}
          >
            {!catchments ? (
              <Muted>Loading…</Muted>
            ) : catchments.length === 0 ? (
              <Muted>No places to rank.</Muted>
            ) : (
              <ol className="flex flex-col gap-1">
                {catchments.map((c, i) => (
                  <li key={`${c.source}-${c.id}`}>
                    <button
                      type="button"
                      onClick={() => runBufferAt({ lat: c.lat, lng: c.lng }, true)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#faf7f2] cursor-pointer"
                    >
                      <span className="w-6 text-[12.5px] font-bold text-[#8a8a85]" style={inter}>
                        {i + 1}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-[13.5px] font-semibold text-[#3d3229] truncate" style={inter}>
                          {c.name}
                        </span>
                        <span className="block text-[12px] text-[#8a8a85]" style={inter}>
                          {KIND_LABEL[c.kind] ?? c.kind}
                          {c.source === 'demo' ? ' (demo)' : ''} · {c.seats.toLocaleString()} seats
                        </span>
                      </span>
                      <span className="text-[13px] font-bold text-[#3d3229]" style={inter}>
                        {c.bookings.toLocaleString()}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
