'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useDevice } from '@/lib/devices/deviceContext';
import { useLiveData, LiveTelemetry } from '@/lib/firebase/rtdb';
import { emergencyContacts, EmergencyContact } from '@/lib/data/emergency-contacts';
import { pastIncidents, PastIncident } from '@/lib/data/past-incidents';
import { fetchReports, CrowdsourcedReport } from '@/lib/firebase/reports';
import { getFireSeverity } from '@/lib/utils/severity';
import { Thermometer, Wind, ExternalLink, ShieldAlert, Phone, Clock, FileText } from 'lucide-react';
import { useAuth } from '@/lib/firebase/auth';

interface DeviceMapProps {
  customCenter?: [number, number];
  customZoom?: number;
  deviceData?: any;
  deviceName?: string;
}


// Map center manager
function ChangeView({ center, zoom = 13 }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function DeviceMap({ customCenter, customZoom }: DeviceMapProps) {
  const { selectedDevice, devices } = useDevice();
  const { data: liveData } = useLiveData();
  const { role } = useAuth();
  
  const [reports, setReports] = useState<CrowdsourcedReport[]>([]);
  
  // Layer visibility state
  const [showDevices, setShowDevices] = useState(true);
  const [showContacts, setShowContacts] = useState(true);
  const [showReports, setShowReports] = useState(true);
  const [showHistory, setShowHistory] = useState(true);

  // Fetch reports on mount
  useEffect(() => {
    fetchReports()
      .then(setReports)
      .catch(err => console.error("Failed to load reports on map:", err));
  }, []);

  // Center based on selected active device, or fallback
  const activePosition: [number, number] = useMemo(() => {
    if (customCenter) return customCenter;
    if (liveData && selectedDevice.isReal && liveData.latitude && liveData.longitude) {
      return [liveData.latitude, liveData.longitude];
    }
    return [selectedDevice.latitude, selectedDevice.longitude];
  }, [selectedDevice, liveData, customCenter]);

  // Icons builders using inline SVGs to avoid leaflet image bundling errors
  const createDivIcon = (html: string, color: string) => {
    return L.divIcon({
      html: `<div style="display: flex; align-items: center; justify-content: center; width: 30px; height: 30px;">${html}</div>`,
      className: 'custom-leaflet-icon',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -10]
    });
  };

  // 1. Device Icons
  const getDeviceIcon = (deviceItem: any, isActive: boolean) => {
    let color = '#64748b'; // Idle grey
    let isPulsing = false;

    if (isActive) {
      const severity = liveData ? getFireSeverity(liveData.flame, liveData.gas, liveData.temperature) : 'No Fire';
      color = {
        'No Fire': '#10b981', // green
        'Low': '#f59e0b',     // yellow
        'Medium': '#f97316',  // orange
        'High': '#ea580c',    // dark orange
        'Critical': '#ef4444' // red
      }[severity] || '#10b981';
      isPulsing = severity !== 'No Fire';
    } else {
      color = '#10b981'; // other nodes green
    }

    return createDivIcon(`
      <div style="position: relative; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
        ${isPulsing ? `
          <span style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background-color: ${color}; opacity: 0.6; animation: ping 1.2s infinite;"></span>
          <span style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background-color: ${color}; opacity: 0.2; animation: pulse-ring 2.4s infinite;"></span>
        ` : ''}
        <span style="position: relative; width: 12px; height: 12px; border-radius: 50%; background-color: ${color}; border: 2px solid #ffffff; box-shadow: 0 0 8px ${color};"></span>
      </div>
    `, color);
  };

  // 2. Emergency Contact Icons
  const getContactIcon = (type: string) => {
    let iconSvg = '';
    let color = '#ef4444';

    if (type === 'fire') {
      color = '#ef4444'; // Red
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`;
    } else if (type === 'ambulance') {
      color = '#3b82f6'; // Blue
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 10h1a3 3 0 0 1 3 3v3.34a2 2 0 0 1-1.18 1.8l-2.9 1.3a2 2 0 0 1-1.74-.08L14 18H7.3a2 2 0 0 1-1.69-.93L3.8 14H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h12.5c1 0 1.9.5 2.5 1.3Z"/><path d="M14 18V8"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="18.5" r="2.5"/></svg>`;
    } else if (type === 'police') {
      color = '#1e3a8a'; // Dark Blue
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    } else {
      color = '#8b5cf6'; // Purple disaster
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    }

    return createDivIcon(`
      <div style="background-color: ${color}; border: 1.5px solid white; border-radius: 50%; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.4);">
        ${iconSvg}
      </div>
    `, color);
  };

  // 3. Crowdsourced Report Icons
  const getReportIcon = (severity: string) => {
    const color = {
      'Low': '#f59e0b',
      'Medium': '#f97316',
      'High': '#ea580c',
      'Critical': '#ef4444'
    }[severity] || '#f97316';

    return createDivIcon(`
      <div style="position: relative; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center; animation: heartbeat 1.5s infinite;">
        <span style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background-color: ${color}; opacity: 0.35; transform: scale(1.4);"></span>
        <div style="background-color: ${color}; border: 2.5px solid #000; border-radius: 5px; width: 16px; height: 16px; transform: rotate(45deg); box-shadow: 0 0 10px ${color};"></div>
      </div>
    `, color);
  };

  // 4. Historical Incident Icons
  const getHistoryIcon = () => {
    return createDivIcon(`
      <div style="background-color: #475569; border: 1.5px solid #cbd5e1; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">
        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>
      </div>
    `, '#475569');
  };

  return (
    <div className="w-full flex flex-col md:flex-row gap-5">
      
      {/* Sidebar Controls & Legend */}
      <div className="w-full md:w-64 shrink-0 flex flex-col gap-4">
        
        {/* Layer Toggles */}
        <div className="glass-panel p-4 rounded-2xl border-slate-800/80 space-y-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Map Layers</h3>
          <div className="space-y-2">
            {role !== 'guest' && (
              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDevices}
                  onChange={(e) => setShowDevices(e.target.checked)}
                  className="rounded border-slate-750 bg-slate-955 accent-orange-500 text-orange-600 h-4 w-4"
                />
                <span>Telemetry Nodes</span>
              </label>
            )}
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showContacts}
                onChange={(e) => setShowContacts(e.target.checked)}
                className="rounded border-slate-750 bg-slate-950 accent-orange-500 text-orange-600 h-4 w-4"
              />
              <span>Emergency Stations</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showReports}
                onChange={(e) => setShowReports(e.target.checked)}
                className="rounded border-slate-750 bg-slate-950 accent-orange-500 text-orange-600 h-4 w-4"
              />
              <span>Citizen Reports</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showHistory}
                onChange={(e) => setShowHistory(e.target.checked)}
                className="rounded border-slate-750 bg-slate-950 accent-orange-500 text-orange-600 h-4 w-4"
              />
              <span>Past Fires Timeline</span>
            </label>
          </div>
        </div>

        {/* Legend */}
        <div className="glass-panel p-4 rounded-2xl border-slate-800/80 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Legend</h3>
          <div className="space-y-2.5 text-[10px] text-slate-400 font-medium">
            {role !== 'guest' && (
              <>
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full border border-white bg-emerald-500 inline-block shadow-sm"></span>
                  <span>Active Node (Clear)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full border border-white bg-red-500 inline-block shadow-sm animate-pulse"></span>
                  <span>Active Node (Alert Triggered)</span>
                </div>
              </>
            )}
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-[8px] border border-white">F</span>
              <span>Fire Brigade Station</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-[8px] border border-white">A</span>
              <span>Ambulance Service</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-full bg-indigo-900 text-white flex items-center justify-center font-bold text-[8px] border border-white">P</span>
              <span>Police Outpost</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-md bg-orange-500 border border-slate-900 inline-block rotate-45"></span>
              <span>Citizen Hazard Report</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-full border border-slate-350 bg-slate-600 inline-block"></span>
              <span>Historical Outbreak (Grey Pin)</span>
            </div>
          </div>
        </div>

      </div>

      {/* Unified Map Element */}
      <div className="flex-grow h-[450px] rounded-2xl overflow-hidden border border-slate-200/10 shadow-inner relative z-10">
        <style>{`
          @keyframes ping {
            75%, 100% {
              transform: scale(2.2);
              opacity: 0;
            }
          }
          @keyframes pulse-ring {
            0% { transform: scale(0.5); opacity: 0.8; }
            80%, 100% { transform: scale(3.5); opacity: 0; }
          }
          @keyframes heartbeat {
            0% { transform: scale(1); }
            50% { transform: scale(1.15); }
            100% { transform: scale(1); }
          }
          .leaflet-container {
            width: 100%;
            height: 100%;
            background: #0b0f19 !important;
          }
          .leaflet-popup-content-wrapper {
            background: rgba(15, 23, 42, 0.95) !important;
            color: #f8fafc !important;
            border: 1px solid rgba(255, 255, 255, 0.1) !important;
            backdrop-filter: blur(12px) !important;
            border-radius: 16px !important;
            padding: 4px !important;
          }
          .leaflet-popup-tip {
            background: rgba(15, 23, 42, 0.95) !important;
            border: 1px solid rgba(255, 255, 255, 0.1) !important;
          }
          .leaflet-control-zoom {
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
          }
          .leaflet-control-zoom-in, .leaflet-control-zoom-out {
            background: #0f172a !important;
            color: #94a3b8 !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
          }
          .leaflet-control-zoom-in:hover, .leaflet-control-zoom-out:hover {
            color: #f8fafc !important;
            background: #1e293b !important;
          }
        `}</style>

        <MapContainer
          center={activePosition}
          zoom={customZoom || 13}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          <ChangeView center={activePosition} zoom={customZoom} />

          {/* 1. Device Markers */}
          {showDevices && role !== 'guest' && devices.map((d) => {
            const isActive = d.id === selectedDevice.id;
            const pos: [number, number] = isActive && liveData && d.isReal && liveData.latitude && liveData.longitude
              ? [liveData.latitude, liveData.longitude]
              : [d.latitude, d.longitude];

            return (
              <Marker
                key={d.id}
                position={pos}
                icon={getDeviceIcon(d, isActive)}
              >
                <Popup>
                  <div className="w-60 p-2.5 space-y-3 font-sans">
                    <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
                      <span className="font-extrabold text-sm text-white">{d.name}</span>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded font-extrabold uppercase ${
                        d.isReal ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700/40 text-slate-400'
                      }`}>
                        {d.isReal ? 'Live Unit' : 'Demo Node'}
                      </span>
                    </div>

                    <div className="text-[10px] text-slate-400 space-y-1">
                      <p><span className="font-bold text-slate-300">Placement:</span> {d.building}, {d.floor}</p>
                      <p><span className="font-bold text-slate-300">Room:</span> {d.room}</p>
                    </div>

                    {isActive && liveData && (
                      <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-800 pt-2 font-semibold">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Thermometer size={13} className="text-orange-500" />
                          <span>{liveData.temperature.toFixed(1)} °C</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Wind size={13} className="text-cyan-400" />
                          <span>{liveData.gas} PPM</span>
                        </div>
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* 2. Emergency Contact Markers */}
          {showContacts && emergencyContacts.map((c, index) => (
            <Marker
              key={`contact-${index}`}
              position={[c.lat, c.lng]}
              icon={getContactIcon(c.type)}
            >
              <Popup>
                <div className="w-56 p-2 space-y-2">
                  <div className="border-b border-slate-800 pb-1.5">
                    <span className="font-extrabold text-xs text-white uppercase tracking-wider">{c.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-450 leading-relaxed">{c.address}</p>
                  <div className="flex gap-2 pt-1 border-t border-slate-800">
                    <a
                      href={`tel:${c.phone}`}
                      className="flex-grow py-1.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-[9px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer decoration-transparent"
                    >
                      <Phone size={10} />
                      <span>Call: {c.phone}</span>
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* 3. Crowdsourced Report Markers */}
          {showReports && reports.map((r) => (
            <Marker
              key={r.id}
              position={[r.latitude, r.longitude]}
              icon={getReportIcon(r.severity)}
            >
              <Popup>
                <div className="w-60 p-2.5 space-y-2 font-sans">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                    <span className="font-extrabold text-xs text-white">CITIZEN HAZARD REPORT</span>
                    <span className="text-[8px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-extrabold uppercase animate-pulse">{r.severity}</span>
                  </div>

                  <p className="text-[10px] text-slate-350 italic leading-relaxed font-medium">"{r.description}"</p>

                  <div className="text-[9px] text-slate-500 font-mono space-y-0.5 border-t border-slate-800 pt-2">
                    <p><span className="font-bold">Reported By:</span> {r.reporterName}</p>
                    <p><span className="font-bold">Nearest Station:</span> {r.nearestStation} (~{r.distanceToStation} km)</p>
                    <p><span className="font-bold">Date:</span> {new Date(r.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* 4. Historical Incident Markers */}
          {showHistory && pastIncidents.map((p, index) => (
            <Marker
              key={`history-${index}`}
              position={[p.lat, p.lng]}
              icon={getHistoryIcon()}
            >
              <Popup>
                <div className="w-64 p-2.5 space-y-2.5 font-sans">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                    <span className="font-extrabold text-xs text-white uppercase tracking-wider">{p.title}</span>
                    <span className="text-[8px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-extrabold uppercase">{p.category}</span>
                  </div>

                  <p className="text-[10px] text-slate-400 leading-relaxed font-medium">{p.description}</p>

                  <div className="text-[9px] text-slate-500 font-mono space-y-0.5 border-t border-slate-800 pt-2">
                    <p><span className="font-bold">Date:</span> {p.date}</p>
                    <p><span className="font-bold">Impact:</span> {p.casualties}</p>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

        </MapContainer>
      </div>

    </div>
  );
}
