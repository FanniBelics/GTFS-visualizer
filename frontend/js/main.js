import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import Leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-arrowheads';
import { Entity } from './entity';

console.log('React application is starting...');

const e = React.createElement;

function MapComponent() {
  const mapRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = Leaflet.map('map').setView([47.497, 19.040], 13);

      Leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapRef.current);

      setMarkers(mapRef);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return e('div', { id: 'map', style: { height: '80vh' } });
}

async function loadEntities() {
  const url = '/api/get';
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const json = await resp.json();
  const entities = (json.entity || []).map(raw => Entity.fromJson(raw));

  return entities;
}

async function setMarkers(mapRef) {
    const entities = await loadEntities();
    entities.forEach(entity => {
        if (entity.vehicle.position.latitude && entity.vehicle.position.longitude) {
            const marker = Leaflet.marker([entity.vehicle.position.latitude, entity.vehicle.position.longitude]);
            marker.addTo(mapRef.current);
        }
    });
    
}


function App() {
  return e('div', null,
    e(MapComponent)
  );
}

const root = createRoot(document.getElementById('body'));
root.render(e(App));