import Leaflet from 'leaflet';

const showBus = document.getElementById('bus-filter')?.checked;

export function createMarkers(entityData, map, vehicleType) {
  const lat = entityData.vehicle.position.latitude;
  const lon = entityData.vehicle.position.longitude;

  if (lat == null || lon == null) return null;

  let iconUrl;
  let vehicleName = 'default';
  switch (vehicleType) {
    case 0:
      iconUrl = new URL('../assets/tram.png', import.meta.url).href;
      vehicleName = 'tram';
      break;
    case 1:
      iconUrl = new URL('../assets/subway.png', import.meta.url).href;
      vehicleName = 'subway';
      break;
    case 2:
      iconUrl = new URL('../assets/train.png', import.meta.url).href;
      vehicleName = 'train';
      break;
    case 3:
      iconUrl = new URL('../assets/bus.png', import.meta.url).href;
      vehicleName = 'bus';
      break;
    case 11:
      iconUrl = new URL('../assets/trolley.png', import.meta.url).href;
      vehicleName = 'trolley';
      break;
    case 109:
      iconUrl = new URL('../assets/suburban.png', import.meta.url).href;
      vehicleName = 'suburban';
      break;
    default:
      iconUrl = new URL('../assets/default.png', import.meta.url).href;
      break;
  }
  if(vehicleType != 0 && vehicleType !=3 && vehicleType !=11 && vehicleType !=109
    && vehicleType !=2 && vehicleType !=1
  ){
    console.log("Unknown vehicle type:", vehicleType, entityData.vehicle?.trip?.routeId);
  }

  if(!showBus && vehicleType === 3){
    console.log("Bus hidden");
    return null;
  }

  const vehicleIcon = Leaflet.icon({
    iconUrl,
    iconSize: [35, 35],
    iconAnchor: [12, 12],
  });

  const marker = Leaflet.marker([lat, lon], {
    title: `${entityData.vehicle.vehicle.label ?? 'Unknown'}`,
    riseOnHover: true,
    icon: vehicleIcon,
    vehicleType: vehicleType
  })
  .bindPopup(createPopup(entityData, vehicleName), {
    className: `${vehicleName}-popup-wrapper`,
    closeButton: false,
    autoClose: true,
    closeOnClick: false})
  .addTo(map);

  return marker;
}

function createPopup(entityData, vehicleName) {
  const v = entityData.vehicle || {};
  const pos = v.position || {};
  const trip = v.trip || {};
  const vehicle = v.vehicle || {};

  const container = document.createElement('div');
  container.className = `${vehicleName}-popup`;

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
