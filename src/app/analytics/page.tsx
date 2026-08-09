'use client';

import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

// 30 days of daily active users — mock traffic with a realistic weekly pattern (weekend dips)
// plus gentle upward drift, matching the "▲ 6% this month" MAU trend shown above it.
const DAILY_TRAFFIC = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const weekday = day % 7;
  const weekendDip = weekday === 0 || weekday === 6 ? 0.78 : 1;
  const drift = 1 + (i / 29) * 0.35;
  const noise = 0.9 + Math.sin(i * 1.7) * 0.08 + (i % 3 === 0 ? 0.05 : 0);
  return Math.round(780 * weekendDip * drift * noise);
});

const TOP_DESTINATIONS = [
  { name: 'Fairy Meadows', value: 142 },
  { name: 'Hunza Valley', value: 118 },
  { name: 'Skardu', value: 96 },
  { name: 'Naran & Kaghan', value: 74 },
  { name: 'Deosai Plains', value: 51 },
];

const TOP_OPERATORS = [
  { name: 'Skardu Adventures', value: 86 },
  { name: 'Northern Trails Co.', value: 64 },
  { name: 'Hunza Explorers', value: 51 },
];

const FUNNEL = [
  { name: 'Viewed', value: 24800 },
  { name: 'Signed up', value: 8420 },
  { name: 'Viewed detail', value: 6100 },
  { name: 'Booked', value: 1340 },
];

const TOP_PINS = [
  { name: 'Fairy Meadows Trail', value: 3200 },
  { name: 'Attabad Lake Viewpoint', value: 2650 },
  { name: 'Deosai National Park', value: 2100 },
];

function MetricCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[#ede8dc] p-5">
      <p className="text-[11px] font-semibold text-[#8a8a85] uppercase tracking-wider mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
        {label}
      </p>
      <p className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
        {value}
      </p>
      {sub && (
        <p className="text-[12px] font-semibold text-[#1b7a3d] mt-1" style={{ fontFamily: 'var(--font-inter)' }}>
          {sub}
        </p>
      )}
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
  const max = Math.max(...items.map((i) => i.value));
  const chartHeight = 180;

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
                className="w-full rounded-t-lg transition-opacity"
                style={{
                  height: barHeight,
                  background: color,
                  opacity: hoverIndex === null || isHovered ? 1 : 0.5,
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

function TrafficChart({ data }: { data: number[] }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const width = 900;
  const height = 220;
  const padTop = 16;
  const padBottom = 28;
  const padLeft = 8;
  const padRight = 8;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const points = data.map((v, i) => {
    const x = padLeft + (i / (data.length - 1)) * plotW;
    const y = padTop + plotH - ((v - min) / range) * plotH;
    return { x, y, v };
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
          <linearGradient id="trafficFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b7a3d" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1b7a3d" stopOpacity="0" />
          </linearGradient>
        </defs>

        {Array.from({ length: gridLines + 1 }, (_, i) => {
          const y = padTop + (plotH / gridLines) * i;
          return <line key={i} x1={padLeft} x2={width - padRight} y1={y} y2={y} stroke="#ede8dc" strokeWidth="1" />;
        })}

        <path d={areaPath} fill="url(#trafficFill)" />
        <path d={linePath} fill="none" stroke="#1b7a3d" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

        {active && (
          <>
            <line x1={active.x} x2={active.x} y1={padTop} y2={padTop + plotH} stroke="#c8c2b0" strokeWidth="1" strokeDasharray="3,3" />
            <circle cx={active.x} cy={active.y} r="4.5" fill="#1b7a3d" stroke="#fff" strokeWidth="2" />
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
            {active.v.toLocaleString()} users
          </p>
          <p className="text-[10.5px] text-white/60 whitespace-nowrap" style={{ fontFamily: 'var(--font-inter)' }}>
            Day {(hoverIndex ?? 0) + 1}
          </p>
        </div>
      )}

      <div className="flex justify-between mt-2 px-1">
        <span className="text-[11px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>30 days ago</span>
        <span className="text-[11px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>Today</span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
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
          <MetricCard label="Daily Active Users" value="1,240" sub="▲ 4% vs yesterday" />
          <MetricCard label="Monthly Active Users" value="8,420" sub="▲ 6% this month" />
          <MetricCard label="View → Booking Rate" value="5.4%" />
        </div>

        <div className="bg-white rounded-2xl border border-[#ede8dc] p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
                Daily Traffic
              </h2>
              <p className="text-[12.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                Active users per day, last 30 days
              </p>
            </div>
          </div>
          <TrafficChart data={DAILY_TRAFFIC} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
            <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
              Top Destinations
            </h2>
            <BarChart items={TOP_DESTINATIONS} valueLabel="bookings" />
          </div>
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
            <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
              Top Operators
            </h2>
            <BarChart items={TOP_OPERATORS} valueLabel="bookings" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
            <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
              View → Booking Funnel
            </h2>
            <BarChart items={FUNNEL} valueLabel="users" color="#f2a93b" />
          </div>

          <div className="bg-white rounded-2xl border border-[#ede8dc] p-6">
            <h2 className="text-[15px] font-bold text-[#3d3229] mb-4" style={{ fontFamily: 'var(--font-poppins)' }}>
              Most-Engaged Map Pins
            </h2>
            <BarChart items={TOP_PINS} valueLabel="views" />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
