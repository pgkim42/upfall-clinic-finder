'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import type { Locale } from '@/lib/locale';
import {
  Circle,
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  Tooltip,
  ZoomControl,
  useMap,
} from 'react-leaflet';

export type ClinicMapMarker = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  href?: string;
  index: number;
};

export type ClinicMapProps = {
  center: { lat: number; lng: number; label: string };
  radiusKm?: number;
  markers: ClinicMapMarker[];
  ariaLabel: string;
  locale: Locale;
};

const MAP_TEXT = {
  ko: { zoomIn: '확대', zoomOut: '축소', origin: '기준점' },
  en: { zoomIn: 'Zoom in', zoomOut: 'Zoom out', origin: 'Starting point' },
} satisfies Record<Locale, Record<string, string>>;

const TILE_URL = process.env.NEXT_PUBLIC_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const SINGLE_POINT_ZOOM = 15;

// 반경 원이 있으면 원에, 없으면 마커 전체에 맞춘다. 검색이 바뀌면 다시 맞춘다.
function FitBounds({ center, radiusKm, markers }: Pick<ClinicMapProps, 'center' | 'radiusKm' | 'markers'>) {
  const map = useMap();
  useEffect(() => {
    const origin = L.latLng(center.lat, center.lng);
    if (radiusKm) {
      // L.circle().getBounds() 는 지도에 붙은 원에서만 동작하므로, 반경 지름 크기의 경계를 좌표로 바로 만든다.
      map.fitBounds(origin.toBounds(radiusKm * 2000), { animate: false });
      return;
    }
    const points = markers.map((marker) => L.latLng(marker.lat, marker.lng));
    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { animate: false, padding: [32, 32] });
    } else {
      map.setView(points[0] ?? origin, SINGLE_POINT_ZOOM, { animate: false });
    }
  }, [map, center.lat, center.lng, radiusKm, markers]);
  return null;
}

export default function ClinicMap({ center, radiusKm, markers, ariaLabel, locale }: ClinicMapProps) {
  const text = MAP_TEXT[locale];
  const originPosition = useMemo<[number, number]>(() => [center.lat, center.lng], [center.lat, center.lng]);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div
      className="clinic-map__canvas"
      role="region"
      aria-label={ariaLabel}
    >
      <MapContainer
        center={originPosition}
        zoom={13}
        scrollWheelZoom={false}
        zoomControl={false}
        zoomAnimation={!reducedMotion}
        fadeAnimation={!reducedMotion}
        markerZoomAnimation={!reducedMotion}
        inertia={!reducedMotion}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
        <ZoomControl position="topleft" zoomInTitle={text.zoomIn} zoomOutTitle={text.zoomOut} />
        {radiusKm ? (
          <>
            <Circle
              center={originPosition}
              radius={radiusKm * 1000}
              className="clinic-map__radius"
              interactive={false}
            />
            <CircleMarker center={originPosition} radius={9} className="clinic-map__origin">
              <Popup>{text.origin}: {center.label}</Popup>
            </CircleMarker>
          </>
        ) : null}
        {markers.map((marker) => (
          <CircleMarker
            key={marker.id}
            center={[marker.lat, marker.lng]}
            radius={13}
            className="clinic-map__marker"
          >
            <Tooltip permanent direction="center" className="clinic-map__num">
              {marker.index}
            </Tooltip>
            <Popup>
              {marker.href ? <Link href={marker.href}>{marker.name}</Link> : marker.name}
            </Popup>
          </CircleMarker>
        ))}
        <FitBounds center={center} radiusKm={radiusKm} markers={markers} />
      </MapContainer>
    </div>
  );
}
