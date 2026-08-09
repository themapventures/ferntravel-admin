'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

type MapStatus = 'loading' | 'ready' | 'error';

interface PinMapProps {
  lat: number;
  lng: number;
  /** When provided, the marker can be dragged and this fires with the new position. */
  onChange?: (coords: { lat: number; lng: number }) => void;
  height?: number;
}

export default function PinMap({ lat, lng, onChange, height = 260 }: PinMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const [status, setStatus] = useState<MapStatus>(MAPBOX_TOKEN ? 'loading' : 'error');

  // Mount once — the map instance and marker are created here; live lat/lng updates
  // from props are applied in the effect below via marker.setLngLat, not by recreating
  // the map (which would flash and reset zoom/pan on every keystroke in the lat/lng inputs).
  useEffect(() => {
    if (!containerRef.current || mapRef.current || !MAPBOX_TOKEN) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;

    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: 'mapbox://styles/mapbox/outdoors-v12',
        center: [lng, lat],
        zoom: 11,
      });
    } catch (err) {
      console.error('Mapbox init threw:', err);
      queueMicrotask(() => setStatus('error'));
      return;
    }
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl(), 'top-right');

    const marker = new mapboxgl.Marker({ color: '#1b7a3d', draggable: !!onChange })
      .setLngLat([lng, lat])
      .addTo(map);
    markerRef.current = marker;

    if (onChange) {
      marker.on('dragend', () => {
        const pos = marker.getLngLat();
        onChange({ lat: pos.lat, lng: pos.lng });
      });
    }

    map.on('load', () => {
      map.resize();
      setStatus('ready');
    });
    map.on('error', (e) => console.error('Mapbox error event:', e.error));

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally mount-once; see comment above
  }, []);

  // Keep the marker (and map view) in sync when lat/lng change from outside the map itself
  // (e.g. the admin typing directly into the Latitude/Longitude fields).
  useEffect(() => {
    if (!markerRef.current || !mapRef.current) return;
    const current = markerRef.current.getLngLat();
    if (Math.abs(current.lat - lat) < 1e-9 && Math.abs(current.lng - lng) < 1e-9) return;
    markerRef.current.setLngLat([lng, lat]);
    mapRef.current.easeTo({ center: [lng, lat], duration: 300 });
  }, [lat, lng]);

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden border border-[#ede8dc] bg-[#eef3f0]"
      style={{ height }}
    >
      <div ref={containerRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[#8a8a85] text-[13px]" style={{ fontFamily: 'var(--font-inter)' }}>
            Loading map…
          </span>
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[#8a8a85] text-[13px]" style={{ fontFamily: 'var(--font-inter)' }}>
            Map unavailable right now.
          </span>
        </div>
      )}
      {status === 'ready' && onChange && (
        <div
          className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full text-[11px] font-semibold pointer-events-none"
          style={{ background: 'rgba(26,26,26,0.75)', color: '#fff', fontFamily: 'var(--font-inter)' }}
        >
          Drag the pin to correct its location
        </div>
      )}
    </div>
  );
}
