import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom ISS emoji icon
const issIcon = L.divIcon({
  className: 'iss-marker',
  html: `<div style="font-size:32px;filter:drop-shadow(0 0 8px #6366f1);animation:float 3s ease-in-out infinite">🛸</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -22],
});

// Trail dot icon
const dotIcon = L.divIcon({
  className: 'iss-marker',
  html: `<div style="width:8px;height:8px;border-radius:50%;background:rgba(99,102,241,0.6);border:1px solid #6366f1"></div>`,
  iconSize: [8, 8],
  iconAnchor: [4, 4],
});

function MapRecenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.flyTo([lat, lng], map.getZoom(), { animate: true, duration: 1.5 });
    }
  }, [lat, lng, map]);
  return null;
}

export default function ISSMap({ position, trajectory }) {
  const center = position
    ? [position.latitude, position.longitude]
    : [0, 0];

  const pathCoords = trajectory.map((p) => [p.latitude, p.longitude]);

  return (
    <div className="w-full h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-xl">
      <MapContainer
        center={center}
        zoom={3}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Trajectory path */}
        {pathCoords.length > 1 && (
          <Polyline
            positions={pathCoords}
            pathOptions={{
              color: '#6366f1',
              weight: 2.5,
              opacity: 0.8,
              dashArray: '6 4',
            }}
          />
        )}

        {/* Trail dots */}
        {trajectory.slice(0, -1).map((p, i) => (
          <Marker
            key={`trail-${i}`}
            position={[p.latitude, p.longitude]}
            icon={dotIcon}
          >
            <Popup>
              <div className="text-xs p-1">
                <div className="font-semibold">Position #{i + 1}</div>
                <div>Lat: {p.latitude.toFixed(4)}°</div>
                <div>Lng: {p.longitude.toFixed(4)}°</div>
                <div>Time: {p.timeLabel}</div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Current ISS position */}
        {position && (
          <>
            <Marker position={center} icon={issIcon}>
              <Popup>
                <div className="min-w-[160px] text-sm">
                  <div className="font-bold text-space-600 mb-1">🛸 ISS Live Position</div>
                  <div className="text-xs space-y-0.5">
                    <div>📍 Lat: <b>{position.latitude.toFixed(4)}°</b></div>
                    <div>📍 Lng: <b>{position.longitude.toFixed(4)}°</b></div>
                    <div>🕐 {position.timeLabel}</div>
                  </div>
                </div>
              </Popup>
            </Marker>
            <MapRecenter lat={position.latitude} lng={position.longitude} />
          </>
        )}
      </MapContainer>
    </div>
  );
}
