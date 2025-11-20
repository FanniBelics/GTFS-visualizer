import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import Leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-arrowheads';
import { Entity } from './entity';
import { createBusMarkers } from './vehicle_markers';
import './vehicle_type_map'
import useSWR from "swr";
import { vehicleTypeMap } from './vehicle_type_map';


console.log('React application is starting...');
const fetcher = (url) => fetch(url).then((res) => res.json());

const e = React.createElement;

function MapComponent() {
  const mapRef = useRef(null);
  const markersRef = useRef(new Map()); 

  const { data, error, isLoading } = useSWR('/api/get', fetcher, {
    refreshInterval: 10000 //10s
  });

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

  // update markers whenever new data arrives
  useEffect(() => {
    if (!data) return;
    const map = mapRef.current;
    if (!map) return;

    updateMarkers(markersRef, map, data.entity);
  }, [data]);

  if (error) console.error('SWR error', error);

  return e('div', { id: 'map', style: { height: '80vh' } });
}

async function updateMarkers(markersRef, map, entities = []) {
  const seen = new Set();

  entities.forEach(entity => {
    const lat = entity.vehicle?.position?.latitude;
    const lon = entity.vehicle?.position?.longitude;
    if (lat == null || lon == null) return;

    const id = entity.id ?? `${lat},${lon}`;
    seen.add(id);

    const existing = markersRef.current.get(id);
    if (existing) {
      existing.setLatLng([lat, lon]);
    } else {
      var vehicleType = vehicleTypeMap[entity.vehicle?.trip?.routeId] || 'default';
      if(vehicleType === 3) {
        const marker = createBusMarkers(entity, map, markersRef); 

        markersRef.current.set(entity.id, marker);
      }
      else{
      const marker = Leaflet.marker([lat, lon],
        {title: `${vehicleType ?? 'Vehicle'}`},
        {riseOnHover: true}
      )
      .bindPopup(`Vehicle ID: ${entity.vehicle?.vehicle?.id ?? 'N/A'}<br/>`)
      .addTo(map);
      markersRef.current.set(id, marker);
    }
    }
  });

  for (const [id, marker] of markersRef.current) {
    if (!seen.has(id)) {
      marker.remove();
      markersRef.current.delete(id);
    }
  }
}


function App() {
  return e('div', null,
    e(MapComponent)
  );
}

const root = createRoot(document.getElementById('body'));
root.render(e(App));