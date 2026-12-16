'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { FeatureCollection, Point, Polygon } from 'geojson';
import type { BufferAnalysis, SpatialHeatmap, SpatialHotspots } from '@/lib/admin-api';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

// Northern Pakistan — where every demo destination and almost all real trips sit.
const INITIAL_CENTER: [number, number] = [73.9, 35.2];
const INITIAL_ZOOM = 6.1;

const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] };

type MapStatus = 'loading' | 'ready' | 'error';

export interface MapFocus {
  lng: number;
  lat: number;
  zoom?: number;
  /** Changes on every request so flying to the same spot twice still works. */
  key: number;
}

interface SpatialMapProps {
  heatmap: SpatialHeatmap | null;
  hotspots: SpatialHotspots | null;
  buffer: BufferAnalysis | null;
  showHeatmap: boolean;
  showHotspots: boolean;
  focus: MapFocus | null;
  onMapClick: (coords: { lat: number; lng: number }) => void;
  height?: number;
}

// Mapbox expressions can't compute a dataset max, so normalise weights client-side to 0–1.
function withNormalizedWeight<G extends Point | Polygon>(
  fc: { features: { geometry: G; properties: { bookings: number; seats: number } & object }[] } | null,
  key: 'bookings' | 'seats',
): FeatureCollection {
  if (!fc || fc.features.length === 0) return EMPTY;
  const max = Math.max(1, ...fc.features.map((f) => f.properties[key]));
  return {
    type: 'FeatureCollection',
    features: fc.features.map((f) => ({
      type: 'Feature',
      geometry: f.geometry,
      properties: { ...f.properties, w: f.properties[key] / max },
    })),
  };
}

function bufferData(buffer: BufferAnalysis | null) {
  if (!buffer) return { area: EMPTY, center: EMPTY, places: EMPTY };
  return {
    area: {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', geometry: buffer.geometry, properties: {} }],
    } as FeatureCollection,
    center: {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', geometry: { type: 'Point', coordinates: [buffer.center.lng, buffer.center.lat] }, properties: {} },
      ],
    } as FeatureCollection,
    places: {
      type: 'FeatureCollection',
      features: buffer.places.map((p) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
        properties: { name: p.name, kind: p.kind, source: p.source, distance_km: p.distance_km },
      })),
    } as FeatureCollection,
  };
}

function setSourceData(map: mapboxgl.Map, id: string, data: FeatureCollection) {
  const source = map.getSource(id) as mapboxgl.GeoJSONSource | undefined;
  source?.setData(data);
}

export default function SpatialMap({
  heatmap,
  hotspots,
  buffer,
  showHeatmap,
  showHotspots,
  focus,
  onMapClick,
  height = 560,
}: SpatialMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const onMapClickRef = useRef(onMapClick);
  const [status, setStatus] = useState<MapStatus>(MAPBOX_TOKEN ? 'loading' : 'error');

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  // Mount once; data changes are pushed into the existing sources by the effects below.
  useEffect(() => {
    if (!containerRef.current || mapRef.current || !MAPBOX_TOKEN) return;
    mapboxgl.accessToken = MAPBOX_TOKEN;

    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: 'mapbox://styles/mapbox/light-v11',
        center: INITIAL_CENTER,
        zoom: INITIAL_ZOOM,
      });
    } catch (err) {
      console.error('Mapbox init threw:', err);
      queueMicrotask(() => setStatus('error'));
      return;
    }
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.addControl(new mapboxgl.ScaleControl({ unit: 'metric' }), 'bottom-right');

    const hoverPopup = new mapboxgl.Popup({ closeButton: false, closeOnClick: false, offset: 8 });

    map.on('load', () => {
      map.addSource('hotspots', { type: 'geojson', data: EMPTY });
      map.addSource('heatmap', { type: 'geojson', data: EMPTY });
      map.addSource('buffer-area', { type: 'geojson', data: EMPTY });
      map.addSource('buffer-center', { type: 'geojson', data: EMPTY });
      map.addSource('buffer-places', { type: 'geojson', data: EMPTY });

      map.addLayer({
        id: 'hotspots-fill',
        type: 'fill',
        source: 'hotspots',
        paint: {
          'fill-color': [
            'interpolate', ['linear'], ['get', 'w'],
            0, '#fff1cf',
            0.2, '#f8c66d',
            0.45, '#f2a93b',
            0.7, '#e0702f',
            1, '#b8321f',
          ],
          'fill-opacity': 0.6,
        },
      });
      map.addLayer({
        id: 'hotspots-outline',
        type: 'line',
        source: 'hotspots',
        paint: { 'line-color': '#ffffff', 'line-width': 0.8, 'line-opacity': 0.8 },
      });

      map.addLayer({
        id: 'heatmap',
        type: 'heatmap',
        source: 'heatmap',
        paint: {
          'heatmap-weight': ['interpolate', ['linear'], ['get', 'w'], 0, 0.05, 1, 1],
          'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 5, 1, 11, 3],
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 5, 10, 8, 20, 12, 40],
          'heatmap-opacity': 0.85,
          'heatmap-color': [
            'interpolate', ['linear'], ['heatmap-density'],
            0, 'rgba(27,122,61,0)',
            0.15, 'rgba(27,122,61,0.55)',
            0.35, '#8cc63f',
            0.55, '#f2d43b',
            0.75, '#f2a93b',
            1, '#c7372a',
          ],
        },
      });

      map.addLayer({
        id: 'buffer-fill',
        type: 'fill',
        source: 'buffer-area',
        paint: { 'fill-color': '#1b7a3d', 'fill-opacity': 0.1 },
      });
      map.addLayer({
        id: 'buffer-line',
        type: 'line',
        source: 'buffer-area',
        paint: { 'line-color': '#146030', 'line-width': 2, 'line-dasharray': [2, 1.5] },
      });
      map.addLayer({
        id: 'buffer-places',
        type: 'circle',
        source: 'buffer-places',
        paint: {
          'circle-radius': 5,
          'circle-color': ['match', ['get', 'kind'], 'tour', '#f2a93b', 'destination', '#3d3229', '#1b7a3d'],
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1.5,
        },
      });
      map.addLayer({
        id: 'buffer-places-label',
        type: 'symbol',
        source: 'buffer-places',
        layout: {
          'text-field': ['get', 'name'],
          'text-size': 11,
          'text-offset': [0, 1.1],
          'text-anchor': 'top',
          'text-optional': true,
        },
        paint: { 'text-color': '#3d3229', 'text-halo-color': '#ffffff', 'text-halo-width': 1.2 },
      });
      map.addLayer({
        id: 'buffer-center',
        type: 'circle',
        source: 'buffer-center',
        paint: {
          'circle-radius': 6,
          'circle-color': '#146030',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2.5,
        },
      });

      map.on('mousemove', 'hotspots-fill', (e) => {
        const f = e.features?.[0];
        if (!f?.properties) return;
        map.getCanvas().style.cursor = 'crosshair';
        const p = f.properties as Record<string, unknown>;
        hoverPopup
          .setLngLat(e.lngLat)
          .setHTML(
            `<div style="font-family:var(--font-inter);font-size:12px;line-height:1.45">
               <strong>#${p.rank} hotspot</strong><br/>
               ${Number(p.bookings).toLocaleString()} bookings · ${Number(p.seats).toLocaleString()} seats<br/>
               <span style="color:#8a8a85">Mostly ${String(p.top_destination ?? '—').replace(/[<>&]/g, '')}</span>
             </div>`,
          )
          .addTo(map);
      });
      map.on('mouseleave', 'hotspots-fill', () => {
        map.getCanvas().style.cursor = '';
        hoverPopup.remove();
      });

      map.on('click', (e) => onMapClickRef.current({ lat: e.lngLat.lat, lng: e.lngLat.lng }));

      map.resize();
      setStatus('ready');
    });
    map.on('error', (e) => console.error('Mapbox error event:', e.error));

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      hoverPopup.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (status !== 'ready' || !mapRef.current) return;
    setSourceData(mapRef.current, 'heatmap', withNormalizedWeight(heatmap, 'seats'));
  }, [heatmap, status]);

  useEffect(() => {
    if (status !== 'ready' || !mapRef.current) return;
    setSourceData(mapRef.current, 'hotspots', withNormalizedWeight(hotspots, 'bookings'));
  }, [hotspots, status]);

  useEffect(() => {
    if (status !== 'ready' || !mapRef.current) return;
    const data = bufferData(buffer);
    setSourceData(mapRef.current, 'buffer-area', data.area);
    setSourceData(mapRef.current, 'buffer-center', data.center);
    setSourceData(mapRef.current, 'buffer-places', data.places);
  }, [buffer, status]);

  useEffect(() => {
    const map = mapRef.current;
    if (status !== 'ready' || !map) return;
    map.setLayoutProperty('heatmap', 'visibility', showHeatmap ? 'visible' : 'none');
    map.setLayoutProperty('hotspots-fill', 'visibility', showHotspots ? 'visible' : 'none');
    map.setLayoutProperty('hotspots-outline', 'visibility', showHotspots ? 'visible' : 'none');
  }, [showHeatmap, showHotspots, status]);

  useEffect(() => {
    if (status !== 'ready' || !mapRef.current || !focus) return;
    mapRef.current.flyTo({ center: [focus.lng, focus.lat], zoom: focus.zoom ?? 9, duration: 900 });
  }, [focus, status]);

  return (
    <div
      className="relative w-full rounded-2xl overflow-hidden border border-[#ede8dc] bg-[#eef3f0]"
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
      {status === 'ready' && (
        <div
          className="absolute top-3 left-3 px-3 py-1.5 rounded-full text-[11px] font-semibold pointer-events-none"
          style={{ background: 'rgba(26,26,26,0.75)', color: '#fff', fontFamily: 'var(--font-inter)' }}
        >
          Click anywhere to run a buffer analysis
        </div>
      )}
    </div>
  );
}
