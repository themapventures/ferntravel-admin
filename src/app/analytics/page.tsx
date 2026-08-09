'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import * as adminApi from '@/lib/admin-api';
import type { DailySeriesPoint, TopDestination, TopOperator } from '@/lib/admin-api';

const RANGE_OPTIONS = [7, 15, 30, 90] as const;

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
      <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
        {label}
      </p>
      <p className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
        {value}
      </p>
    </div>
  );
}

function BarChart({
  items,
  valueLabel,
  color = '#1b7a3d',
}: {
  items: { name: string; value: number }[];
  valueLabel: string;
  color?: string;
}) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [grown, setGrown] = useState(false);
  const max = Math.max(1, ...items.map((i) => i.value));
  const chartHeight = 180;

  useEffect(() => {
    const id = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (items.length === 0) {
    return (
      <p className="text-[13.5px] text-[#8a8a85] py-8 text-center" style={{ fontFamily: 'var(--font-inter)' }}>
        No data yet.
      </p>
    );
  }

  return (
    <div>
      <div className="flex items-end gap-3" style={{ height: chartHeight }}>
        {items.map((item, i) => {
          const barHeight = Math.max(4, (item.value / max) * (chartHeight - 28));
          const isHovered = hoverIndex === i;
          return (
            <div
              key={item.name}
              className="flex-1 h-full flex flex-col items-center justify-end relative"
              onMouseEnter={() => setHoverIndex(i)}
              onMouseLeave={() => setHoverIndex(null)}
            >
              {isHovered && (
                <div
                  className="absolute -translate-x-1/2 px-2.5 py-1.5 rounded-lg pointer-events-none z-10 whitespace-nowrap"
                  style={{ left: '50%', bottom: barHeight + 30, background: '#1a1a1a' }}
                >
                  <p className="text-[12px] font-bold text-white" style={{ fontFamily: 'var(--font-inter)' }}>
                    {item.value.toLocaleString()} {valueLabel}
                  </p>
                </div>
              )}
              <p className="text-[11.5px] font-bold text-[#3d3229] mb-1" style={{ fontFamily: 'var(--font-inter)' }}>
                {item.value.toLocaleString()}
              </p>
              <div
                className="w-full rounded-t-lg transition-[height,opacity] ease-out"
                style={{
                  height: grown ? barHeight : 0,
                  background: color,
                  opacity: hoverIndex === null || isHovered ? 1 : 0.5,
                  transitionDuration: '450ms, 200ms',
                  transitionDelay: `${i * 40}ms, 0ms`,
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-3 mt-2 border-t border-[#ede8dc] pt-2">
        {items.map((item) => (
          <p
            key={item.name}
            className="flex-1 text-[11px] font-semibold text-[#8a8a85] text-center leading-tight"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            {item.name}
          </p>
        ))}
      </div>
    </div>
  );
}

function formatShortDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function TrafficChart({
  data,
  color = '#1b7a3d',
  gradientId,
  valueLabel = 'users',
}: {
  data: DailySeriesPoint[];
  color?: string;
  gradientId: string;
  valueLabel?: string;
}) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);
  const width = 900;
  const height = 220;
  const padTop = 16;
  const padBottom = 28;
  const padLeft = 8;
  const padRight = 8;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (data.length === 0) {
    return (
      <p className="text-[13.5px] text-[#8a8a85] py-8 text-center" style={{ fontFamily: 'var(--font-inter)' }}>
        No data yet.
      </p>
    );
  }

  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const range = max - min || 1;

  const points = data.map((d, i) => {
    const x = padLeft + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
    const y = padTop + plotH - ((d.value - min) / range) * plotH;
    return { x, y, v: d.value, date: d.date };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const gridLines = 4;
  const active = hoverIndex !== null ? points[hoverIndex] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        onMouseLeave={() => setHoverIndex(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * width;
          const idx = Math.round(((relX - padLeft) / plotW) * (data.length - 1));
          setHoverIndex(Math.max(0, Math.min(data.length - 1, idx)));
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.45" />
            <stop offset="60%" stopColor={color} stopOpacity="0.15" />
            <stop offset="100%" stopColor={color} stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {Array.from({ length: gridLines + 1 }, (_, i) => {
          const y = padTop + (plotH / gridLines) * i;
          return <line key={i} x1={padLeft} x2={width - padRight} y1={y} y2={y} stroke="#ede8dc" strokeWidth="1" />;
        })}

        <path d={areaPath} fill={`url(#${gradientId})`} style={{ opacity: drawn ? 1 : 0, transition: 'opacity 0.6s ease-out 0.5s' }} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength={1}
          style={{
            strokeDasharray: 1,
            strokeDashoffset: drawn ? 0 : 1,
            transition: 'stroke-dashoffset 0.7s ease-out',
          }}
        />

        {active && (
          <>
            <line x1={active.x} x2={active.x} y1={padTop} y2={padTop + plotH} stroke="#c8c2b0" strokeWidth="1" strokeDasharray="3,3" />
            <circle cx={active.x} cy={active.y} r="4.5" fill={color} stroke="#fff" strokeWidth="2" />
          </>
        )}
      </svg>

      {active && (
        <div
          className="absolute -translate-x-1/2 -translate-y-full pointer-events-none px-3 py-2 rounded-lg text-center"
          style={{
            left: `${(active.x / width) * 100}%`,
            top: `${(active.y / height) * 100}%`,
            marginTop: '-10px',
            background: '#1a1a1a',
          }}
        >
          <p className="text-[13px] font-bold text-white whitespace-nowrap" style={{ fontFamily: 'var(--font-inter)' }}>
            {active.v.toLocaleString()} {valueLabel}
          </p>
          <p className="text-[10.5px] text-white/60 whitespace-nowrap" style={{ fontFamily: 'var(--font-inter)' }}>
            {formatShortDate(active.date)}
          </p>
        </div>
      )}

      <div className="flex justify-between mt-2 px-1">
        <span className="text-[11px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
          {formatShortDate(data[0].date)}
        </span>
        <span className="text-[11px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
          {formatShortDate(data[data.length - 1].date)}
        </span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [rangeDays, setRangeDays] = useState<(typeof RANGE_OPTIONS)[number]>(30);
  const [loading, setLoading] = useState(true);
  const [dauMau, setDauMau] = useState<{ dau: number; mau: number } | null>(null);
  const [traffic, setTraffic] = useState<DailySeriesPoint[]>([]);
  const [signups, setSignups] = useState<DailySeriesPoint[]>([]);
  const [funnel, setFunnel] = useState<{ name: string; value: number }[]>([]);
  const [topPins, setTopPins] = useState<{ id: string; name: string; views: number }[]>([]);
  const [topDestinations, setTopDestinations] = useState<TopDestination[]>([]);
  const [topOperators, setTopOperators] = useState<TopOperator[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.dauMau(),
      adminApi.dailyActiveUsers(rangeDays),
      adminApi.dailySignups(rangeDays),
      adminApi.viewToBookingFunnel(rangeDays),
      adminApi.topPins(rangeDays),
      adminApi.topDestinations(),
      adminApi.topOperators(),
    ]).then(([dm, dau, su, fn, pins, dest, ops]) => {
      if (!active) return;
      setDauMau(dm);
      setTraffic(dau);
      setSignups(su);
      setFunnel(fn);
      setTopPins(pins);
      setTopDestinations(dest);
      setTopOperators(ops);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [rangeDays]);

  const conversionRate =
    funnel.length && funnel[0].value > 0 ? ((funnel[funnel.length - 1].value / funnel[0].value) * 100).toFixed(1) : '0.0';

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="mb-8">
          <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
            Analytics
          </h1>
          <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            Platform-wide engagement and conversion
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <MetricCard label="Daily Active Users" value={loading ? '—' : String(dauMau?.dau ?? 0)} />
          <MetricCard label="Monthly Active Users" value={loading ? '—' : String(dauMau?.mau ?? 0)} />
          <MetricCard label="View → Booking Rate" value={loading ? '—' : `${conversionRate}%`} />
        </div>

        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <p className="text-[13px] font-semibold text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
            Showing last {rangeDays} days
          </p>
          <div className="flex rounded-full border border-[#ede8dc] bg-white p-1">
            {RANGE_OPTIONS.map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setRangeDays(days);
                }}
                className="px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition-colors cursor-pointer"
                style={rangeDays === days ? { background: '#1b7a3d', color: '#fff' } : { color: '#3d3229' }}
              >
                {days}d
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#ede8dc] p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                Daily Traffic
              </h2>
              <p className="text-[12.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                Active users per day
              </p>
            </div>
          </div>
          {loading ? (
            <p className="text-[13.5px] text-[#8a8a85] py-8 text-center" style={{ fontFamily: 'var(--font-inter)' }}>Loading…</p>
          ) : (
            <TrafficChart data={traffic} gradientId="trafficFill" color="#1b7a3d" valueLabel="active users" />
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[#ede8dc] p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                Daily Sign-ups
              </h2>
              <p className="text-[12.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                New accounts created per day
              </p>
            </div>
          </div>
          {loading ? (
            <p className="text-[13.5px] text-[#8a8a85] py-8 text-center" style={{ fontFamily: 'var(--font-inter)' }}>Loading…</p>
          ) : (
            <TrafficChart data={signups} gradientId="signupsFill" color="#f2a93b" valueLabel="new sign-ups" />
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
            <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
              Top Destinations
            </h2>
            {loading ? (
              <p className="text-[13.5px] text-[#8a8a85] py-8 text-center" style={{ fontFamily: 'var(--font-inter)' }}>Loading…</p>
            ) : (
              <BarChart
                items={topDestinations.map((d) => ({ name: d.destination, value: d.bookings_count }))}
                valueLabel="bookings"
              />
            )}
          </div>
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
            <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
              Top Operators
            </h2>
            {loading ? (
              <p className="text-[13.5px] text-[#8a8a85] py-8 text-center" style={{ fontFamily: 'var(--font-inter)' }}>Loading…</p>
            ) : (
              <BarChart
                items={topOperators.map((o) => ({ name: o.operator_name, value: o.bookings_count }))}
                valueLabel="bookings"
                color="#f2a93b"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
            <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
              View → Booking Funnel
            </h2>
            {loading ? (
              <p className="text-[13.5px] text-[#8a8a85] py-8 text-center" style={{ fontFamily: 'var(--font-inter)' }}>Loading…</p>
            ) : (
              <BarChart items={funnel} valueLabel="users" color="#f2a93b" />
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
            <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
              Most-Engaged Map Pins
            </h2>
            {loading ? (
              <p className="text-[13.5px] text-[#8a8a85] py-8 text-center" style={{ fontFamily: 'var(--font-inter)' }}>Loading…</p>
            ) : (
              <BarChart items={topPins.map((p) => ({ name: p.name, value: p.views }))} valueLabel="views" />
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
