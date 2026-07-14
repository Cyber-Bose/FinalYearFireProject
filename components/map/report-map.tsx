'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface ReportMapProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 15);
  }, [center, map]);
  return null;
}

function MapEvents({ onChange }: { onChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

export default function ReportMap({ latitude, longitude, onChange }: ReportMapProps) {
  const position: [number, number] = [latitude, longitude];

  // Draggable marker events
  const markerRef = useRef<any>(null);
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          const latLng = marker.getLatLng();
          onChange(latLng.lat, latLng.lng);
        }
      },
    }),
    [onChange]
  );

  const customIcon = L.divIcon({
    html: `
      <div style="position: relative; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
        <span style="
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: #ef4444;
          opacity: 0.4;
          animation: ping 1.5s infinite;
        "></span>
        <span style="
          position: relative;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background-color: #ef4444;
          border: 2px solid #ffffff;
          box-shadow: 0 0 8px #ef4444;
        "></span>
      </div>
    `,
    className: 'custom-leaflet-marker-report',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });

  return (
    <div className="h-[200px] w-full rounded-xl overflow-hidden border border-slate-700/30 relative z-10">
      <style>{`
        @keyframes ping {
          75%, 100% {
            transform: scale(2.2);
            opacity: 0;
          }
        }
        .leaflet-container {
          width: 100%;
          height: 100%;
          background: #0b0f19 !important;
        }
      `}</style>
      <MapContainer
        center={position}
        zoom={15}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <ChangeView center={position} />
        <MapEvents onChange={onChange} />
        <Marker
          draggable={true}
          eventHandlers={eventHandlers}
          position={position}
          icon={customIcon}
          ref={markerRef}
        />
      </MapContainer>
    </div>
  );
}
