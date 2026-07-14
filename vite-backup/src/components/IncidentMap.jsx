import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { motion } from 'framer-motion';
import { Layers, Crosshair, Map, Info, Calendar, Flame, Thermometer, Wind } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet icon paths in Vite builds
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Helper component to dynamically pan/zoom map on coordinate changes
function ChangeMapView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] !== 0 && center[1] !== 0) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  return null;
}

export default function IncidentMap({ liveData, historyData, crowdfundedData = [], mapFocus = null, isDarkMode }) {
  const [viewMode, setViewMode] = useState('all'); // 'live' or 'all'
  const [zoomLevel, setZoomLevel] = useState(15);
  const [activeCenter, setActiveCenter] = useState(null);

  const STATIC_LAT = 22.5726;
  const STATIC_LNG = 88.3639;

  // Validate coords helper
  const getCoords = (data) => {
    if (data && data.latitude && data.longitude && data.latitude !== 0 && data.longitude !== 0) {
      return [data.latitude, data.longitude];
    }
    return [STATIC_LAT, STATIC_LNG];
  };

  useEffect(() => {
    if (mapFocus) {
      setActiveCenter(mapFocus);
      setZoomLevel(16);
    }
  }, [mapFocus]);

  const liveCoords = getCoords(liveData);
  const isLiveActive = liveData?.gpsFix && liveData?.latitude !== 0;
  const mapCenter = activeCenter || liveCoords;


  // Filter history data to plot incident logs where fire is true
  const incidentHistory = (historyData || []).filter(item => 
    item.latitude && item.longitude && item.latitude !== 0 && item.longitude !== 0
  );

  // Custom Icon Generators
  // 1. Live Device Fire Alert Icon
  const liveFireIcon = L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="relative flex items-center justify-center h-12 w-12">
        <span class="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-60 animate-ping"></span>
        <div class="relative flex items-center justify-center rounded-full h-8 w-8 bg-red-600 border border-red-400 shadow-lg animate-pulse">
          <svg class="h-5 w-5 text-white animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
      </div>
    `,
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  });

  // 2. Live Device Safe Status Icon
  const liveSafeIcon = L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="relative flex items-center justify-center h-10 w-10">
        <span class="absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-40 animate-ping"></span>
        <div class="relative flex items-center justify-center rounded-full h-7 w-7 bg-cyan-500 border border-cyan-300 shadow-md">
          <span class="h-2.5 w-2.5 rounded-full bg-white animate-pulse"></span>
        </div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
  
  // 4. Crowdfunded Incident Icon (Amber/Orange warning flame icon)
  const crowdfundIcon = L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="relative flex items-center justify-center h-10 w-10">
        <span class="absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-60 animate-ping"></span>
        <div class="relative flex items-center justify-center rounded-full h-8 w-8 bg-amber-600 border border-amber-400 shadow-md">
          <svg class="h-4.5 w-4.5 text-slate-950 animate-pulse font-bold" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });

  // 3. Historical Alert Icons
  const getHistoricalIcon = (fire) => {
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div class="relative flex items-center justify-center h-8 w-8">
          <div class="rounded-full h-5 w-5 ${
            fire 
              ? 'bg-red-500 border border-red-300 shadow-[0_0_8px_#ef4444]' 
              : 'bg-slate-500 border border-slate-300 shadow-sm'
          }"></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
  };

  // Recenter button trigger
  const handleRecenter = () => {
    setActiveCenter(null);
    setZoomLevel(15);
  };

  // Human readable date format
  const formatTime = (ts) => {
    if (!ts) return 'Unknown';
    // If the ts is smaller, it's relative uptime seconds (e.g. 347), not epoch ms
    if (ts < 1000000000) {
      return `Uptime: ${ts}s`;
    }
    const date = ts > 10000000000 ? new Date(ts) : new Date(ts * 1000);
    return date.toLocaleString();
  };

  return (
    <div className={`rounded-2xl p-5 border flex flex-col h-full transition-all duration-300 ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      {/* Map Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
            <Map size={18} className="text-orange-500" />
            Interactive Incident Map
          </h2>
          <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Real-time localization and history mapping
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 self-stretch sm:self-auto">
          {/* Map view selector */}
          <div className={`flex rounded-xl p-1 text-xs border font-medium ${
            isDarkMode ? 'bg-slate-900 border-slate-700/60' : 'bg-slate-100 border-slate-200'
          }`}>
            <button
              onClick={() => setViewMode('live')}
              className={`px-3 py-1.5 rounded-lg transition-all duration-200 ${
                viewMode === 'live'
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'hover:opacity-80'
              }`}
            >
              Live Device
            </button>
            <button
              onClick={() => setViewMode('all')}
              className={`px-3 py-1.5 rounded-lg transition-all duration-200 ${
                viewMode === 'all'
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'hover:opacity-80'
              }`}
            >
              All Incidents ({incidentHistory.length + crowdfundedData.length})
            </button>
          </div>

          {/* Recenter Map button */}
          <button
            onClick={handleRecenter}
            className={`p-2.5 rounded-xl border transition-all duration-200 ${
              isDarkMode 
                ? 'bg-slate-800/80 border-slate-700/50 hover:bg-slate-700 text-slate-300' 
                : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600 shadow-sm'
            }`}
            title="Recenter Map"
          >
            <Crosshair size={16} />
          </button>
        </div>
      </div>

      {/* Map Display Panel */}
      <div className="flex-grow min-h-[350px] relative rounded-xl overflow-hidden border border-gray-500/20 shadow-inner">
        <MapContainer 
          center={liveCoords} 
          zoom={zoomLevel} 
          className="h-full w-full"
        >
          {/* OSM Dark Tiles vs Light Tiles */}
          {isDarkMode ? (
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
          ) : (
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          )}

          {/* Map auto-focus controller */}
          <ChangeMapView center={mapCenter} zoom={zoomLevel} />

          {/* Live Device Marker */}
          <Marker 
            position={liveCoords} 
            icon={liveData?.fire ? liveFireIcon : liveSafeIcon}
          >
            <Popup>
              <div className="p-1 max-w-[200px] text-xs">
                <div className="flex items-center space-x-1.5 font-bold text-sm mb-1 text-orange-400">
                  <Flame size={14} />
                  <span>Live IoT Device</span>
                </div>
                <div className="space-y-1 mt-2 text-slate-300 font-medium">
                  <p className="flex justify-between"><span>Status:</span> <span className={liveData?.fire ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>{liveData?.fire ? 'FIRE ALARM' : 'SAFE'}</span></p>
                  <p className="flex justify-between"><span>Temp:</span> <span className="text-white font-semibold">{liveData?.temperature?.toFixed(1)}°C</span></p>
                  <p className="flex justify-between"><span>Smoke:</span> <span className="text-white font-semibold">{liveData?.gas} PPM</span></p>
                  <p className="flex justify-between"><span>GPS Lock:</span> <span className={liveData?.gpsFix ? 'text-emerald-400' : 'text-amber-400'}>{liveData?.gpsFix ? 'Live' : 'Approx'}</span></p>
                  <p className="text-[10px] text-slate-400 mt-2 text-right">
                    {formatTime(liveData?.timestamp)}
                  </p>
                </div>
              </div>
            </Popup>
          </Marker>

          {/* Crowdfunded Active Fire Markers */}
          {viewMode === 'all' && (crowdfundedData || []).map((report) => {
            const coords = [report.latitude, report.longitude];
            return (
              <Marker
                key={report.id}
                position={coords}
                icon={crowdfundIcon}
              >
                <Popup>
                  <div className="p-1 max-w-[200px] text-xs">
                    <div className="flex items-center space-x-1.5 font-bold text-sm mb-1 text-amber-400">
                      <Flame size={14} className="animate-pulse" />
                      <span>Crowdfunded Outbreak</span>
                    </div>
                    <div className="space-y-1 mt-2 text-slate-300 font-medium">
                      <p className="flex justify-between"><span>Severity:</span> <span className="text-red-400 font-bold">{report.severity}</span></p>
                      <p className="flex justify-between"><span>Reporter:</span> <span className="text-white font-semibold">{report.reportedBy?.split('@')[0]}</span></p>
                      
                      {report.photo && (
                        <div className="mt-2 rounded-lg border border-slate-750 overflow-hidden max-h-[80px] bg-black shadow-inner flex items-center justify-center">
                          <img src={report.photo} alt="Report Snapshot" className="w-full h-full object-cover" />
                        </div>
                      )}

                      <div className="mt-2 text-slate-200 bg-slate-950/40 p-2 rounded border border-white/5 leading-normal break-words max-h-[100px] overflow-y-auto">
                        {report.description}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2 text-right">
                        {formatTime(report.timestamp)}
                      </p>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Historical Incident Markers */}
          {viewMode === 'all' && incidentHistory.map((incident) => {
            const coords = [incident.latitude, incident.longitude];
            return (
              <Marker
                key={incident.id}
                position={coords}
                icon={getHistoricalIcon(incident.fire)}
              >
                <Popup>
                  <div className="p-1 max-w-[200px] text-xs">
                    <div className="flex items-center space-x-1.5 font-bold text-sm mb-1 text-slate-300">
                      <Calendar size={14} className="text-cyan-400" />
                      <span>Past Fire Log</span>
                    </div>
                    <div className="space-y-1 mt-2 text-slate-300">
                      <p className="flex justify-between"><span>Event Type:</span> <span className={incident.fire ? 'text-red-400 font-bold' : 'text-slate-400 font-bold'}>{incident.fire ? 'Fire Alarm Triggered' : 'System Clear / Reset'}</span></p>
                      <p className="flex justify-between"><span>Temp:</span> <span className="text-white font-semibold">{incident.temperature?.toFixed(1)}°C</span></p>
                      <p className="flex justify-between"><span>Gas/Smoke:</span> <span className="text-white font-semibold">{incident.gas} PPM</span></p>
                      <p className="text-[10px] text-slate-400 mt-2 text-right">
                        {formatTime(incident.timestamp)}
                      </p>

                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
        
        {/* Floating Map Info Overlay */}
        <div className={`absolute bottom-3 left-3 z-[400] p-2.5 rounded-lg border text-[11px] shadow-lg flex items-center gap-2 pointer-events-none select-none max-w-[240px] md:max-w-none ${
          isDarkMode ? 'bg-slate-950/90 border-slate-800 text-slate-300' : 'bg-white/90 border-slate-200 text-slate-700'
        }`}>
          <Info size={14} className="text-orange-500 shrink-0" />
          <span>Click on markers to view detailed sensor levels and timestamps.</span>
        </div>
      </div>
    </div>
  );
}
