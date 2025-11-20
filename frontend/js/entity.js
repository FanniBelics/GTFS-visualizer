export class Entity {
  constructor(raw = {}) {
    this.id = raw.id ?? null;
    this.vehicle = new VehicleData(raw.vehicle ?? {});
    this.raw = raw;
  }

  static fromJson(raw) {
    return new Entity(raw);
  }
}

class VehicleData {
  constructor(raw = {}) {
    this.trip = new Trip(raw.trip ?? {});
    this.position = new Position(raw.position ?? {});
    this.currentStopSequence = raw.currentStopSequence ?? null;
    this.currentStatus = raw.currentStatus ?? null;
    this.timestamp = raw.timestamp ?? null;
    this.stopId = raw.stopId ?? null;
    this.vehicle = new Vehicle(raw.vehicle ?? {});
  }
}

class Trip {
  constructor(raw = {}) {
    this.tripId = raw.tripId ?? null;
    this.startDate = parseYYYYMMDD(raw.startDate) ?? null;
    this.scheduleRelationship = raw.scheduleRelationship ?? null;
    this.routeId = raw.routeId ?? null;
  }
}

class Position {
  constructor(raw = {}) {
    this.latitude = raw.latitude ?? null;
    this.longitude = raw.longitude ?? null;
    this.bearing = raw.bearing ?? null;
    this.speed = raw.speed ?? null;
  }
}

class Vehicle {
  constructor(raw = {}) {
    this.id = raw.id ?? null;
    this.label = raw.label ?? null;
    this.licensePlate = raw.licensePlate ?? null;
    this.wheelchairAccessible = raw.wheelchairAccessible ?? null;
  }
}

function parseYYYYMMDD(input, asUTC = false) {
  const s = String(input ?? '');
  if (!/^\d{8}$/.test(s)) return null;
  const y = Number(s.slice(0, 4));
  const m = Number(s.slice(4, 6)) - 1;
  const d = Number(s.slice(6, 8));
  return asUTC ? new Date(Date.UTC(y, m, d)) : new Date(y, m, d);
}