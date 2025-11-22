import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import Leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-arrowheads';
import useSWR from 'swr';

import { createMarkers } from './vehicle_markers';
import { vehicleTypeMap } from './vehicle_type_map';
import '../css/style.css';

const fetcher = (url) => fetch(url).then(r => {
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
});
const e = React.createElement;

function MapComponent() {
  const mapRef = useRef(null);
  const markersRef = useRef(new Map());

  const { data, error } = useSWR('/api/get', fetcher, 
    { refreshInterval: 5000 } //10s
  );

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = Leaflet.map('map').setView([47.497, 19.040], 13);
      Leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapRef.current);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!data) return;
    const map = mapRef.current;
    if (!map) return;
    updateMarkers(markersRef, map, data.entity || []);
  }, [data]);

  useEffect(() => {
    function onFiltersChanged(e) {
      const filters = e?.detail ?? window.filters ?? {};
      applyFilters(markersRef, mapRef.current, filters);
    }
    window.addEventListener('filtersChanged', onFiltersChanged);
    if (window.filters) applyFilters(markersRef, mapRef.current, window.filters);
    return () => window.removeEventListener('filtersChanged', onFiltersChanged);
  }, []);

  if (error) console.error('SWR error', error);

  return e('div', { id: 'map', style: { height: '80vh' } });
}

function updateMarkers(markersRef, map, entities = []) {
  const seen = new Set();

  for (const raw of entities) {
    const lat = raw.vehicle?.position?.latitude;
    const lon = raw.vehicle?.position?.longitude;
    if (lat == null || lon == null) continue;

    const id = raw.id ?? `${lat},${lon}`;
    seen.add(id);

    const existing = markersRef.current.get(id);
    if (existing) {
      existing.setLatLng([lat, lon]);
      continue;
    }

    const routeId = String(raw.vehicle?.trip?.routeId ?? '');
    const vehicleType = vehicleTypeMap[routeId] ?? 'default';

    const marker = createMarkers(raw, map, vehicleType);
    if (!marker) continue;

    try { marker.vehicleType = vehicleType; } catch (e) {}

    markersRef.current.set(id, marker);
  }

  for (const [id, marker] of markersRef.current) {
    if (!seen.has(id)) {
      marker.remove();
      markersRef.current.delete(id);
    }
  }
}

function applyFilters(markersRef, map, filters = {}) {
  if (!map) return;
  for (const [, marker] of markersRef.current) {
    const type = marker.vehicleType;
    const keep = (filters[type]  ?? true);
    if (keep) {
      if (!map.hasLayer(marker)) marker.addTo(map);
    } else {
      if (map.hasLayer(marker)) marker.remove();
    }
  }
}

function App() {
  return e('div', null, e(MapComponent));
}

const root = createRoot(document.getElementById('map-holder'));
root.render(e(App));