import Leaflet from 'leaflet';
import React, { useEffect, useRef } from 'react';

export function createBusMarkers(entityData, map) {
  const lat = entityData.vehicle.position.latitude;
  const lon = entityData.vehicle.position.longitude;

  if (lat == null || lon == null) return null;

  const iconUrl = new URL('../assets/bus.png', import.meta.url).href;
  const busIcon = Leaflet.icon({
    iconUrl,
    iconSize: [35, 35],
    iconAnchor: [12, 12],
  });

  const marker = Leaflet.marker([lat, lon], {
    title: `${entityData.vehicle.vehicle.label ?? 'Unknown'}`,
    riseOnHover: true,
    icon: busIcon
  })
  .bindPopup(createBusPopup(entityData))
  .addTo(map);

  return marker;
}

function createBusPopup(entityData) {
  const v = entityData.vehicle || {};
  const pos = v.position || {};
  const trip = v.trip || {};
  const vehicle = v.vehicle || {};

  const container = document.createElement('div');
  container.className = 'bus-popup';

  const header = document.createElement('div');
  header.className = 'bp-header';
  header.textContent = vehicle.id ?? entityData.id ?? 'Unknown vehicle';
  container.appendChild(header);

  const addRow = (label, value) => {
    const row = document.createElement('div');
    row.className = 'bp-row';

    const lbl = document.createElement('span');
    lbl.className = 'bp-label';
    lbl.textContent = label + ': ';

    const val = document.createElement('span');
    val.className = 'bp-value';
    val.textContent = value ?? '';

    row.appendChild(lbl);
    row.appendChild(val);
    container.appendChild(row);
  };

  addRow('Route', trip.routeId ?? '');
  addRow('Start', trip.startDate ? `${String(trip.startDate).slice(0,4)}-${String(trip.startDate).slice(4,6)}-${String(trip.startDate).slice(6,8)}` : '');
  addRow('Lat, Lon', pos.latitude != null && pos.longitude != null ? `${pos.latitude}, ${pos.longitude}` : '');
  addRow('Speed', pos.speed != null ? `${Number(pos.speed).toFixed(2)} m/s` : '');

  return container;
}