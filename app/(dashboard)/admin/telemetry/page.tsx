'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useLiveData, useHistory } from '@/lib/firebase/rtdb';
import { getDemoMetrics } from '@/lib/demo/metrics';
import { useGlobalSettings } from '@/lib/firebase/settings';
import { getSmokeDensity } from '@/lib/utils/smoke';
import { getFireSeverity } from '@/lib/utils/severity';
import { GlassCard } from '@/components/ui/glass-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { LiveCharts } from '@/components/charts/live-charts';
import { 
  Activity, 
  MapPin, 
  Thermometer, 
  Wind, 
  Battery, 
  Droplets, 
  Flame, 
  RefreshCw, 
  Map, 
  ExternalLink 
} from 'lucide-react';

// Dynamic import Leaflet with SSR false to prevent Next.js build errors (Leaflet accesses window)
const DeviceMap = dynamic(() => import('@/components/map/device-map'), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] w-full rounded-2xl bg-slate-900/10 dark:bg-slate-100/5 animate-pulse flex items-center justify-center border border-slate-800/10">
      <span className="text-xs text-slate-500 font-mono tracking-widest uppercase animate-pulse">Initializing GIS Maps...</span>
    </div>
  )
});

export default function TelemetryPage() {
  const { data: liveData, loading: liveLoading, error: liveError } = useLiveData();
  const { history: historyData, loading: historyLoading } = useHistory();
  const { settings } = useGlobalSettings();
  const [timeTicker, setTimeTicker] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  // Periodically refresh the relative sync time display
  useEffect(() => {
    setMounted(true);
    setTimeTicker(Date.now());
    const interval = setInterval(() => {
      setTimeTicker(Date.now());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const relativeTime = useMemo(() => {
    if (!mounted || !timeTicker || !liveData || !liveData.timestamp) return 'Never';
    
    // Check if timestamp is in seconds vs milliseconds
    const tsMs = liveData.timestamp * 1000;
    const diffSec = Math.floor((timeTicker - tsMs) / 1000);

    if (diffSec < 0) return 'Just now'; // Handle machine time sync skews
    if (diffSec < 10) return 'Just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHrs = Math.floor(diffMin / 60);
    return `${diffHrs}h ago`;
  }, [liveData, timeTicker, mounted]);

  // Derived severity check
  const severity = useMemo(() => {
    if (!liveData) return 'No Fire';
    return getFireSeverity(liveData.flame, liveData.gas, liveData.temperature, settings);
  }, [liveData, settings]);

  const severityBadgeConfig = {
    'No Fire': { status: 'safe' as const, label: 'Safe' },
    'Low': { status: 'warning' as const, label: 'Low Alarm' },
    'Medium': { status: 'warning' as const, label: 'Warning' },
    'High': { status: 'critical' as const, label: 'High Alarm' },
    'Critical': { status: 'critical' as const, label: 'Critical Alert' }
  }[severity] || { status: 'safe' as const, label: 'Safe' };

  // Derived smoke density
  const smoke = useMemo(() => {
    if (!liveData) return 0;
    return getSmokeDensity(liveData.gas);
  }, [liveData]);

  // Demo metadata linked to severity status
  const demoMetrics = useMemo(() => {
    const fireState = liveData ? (liveData.fireStatus || liveData.flame) : false;
    return getDemoMetrics(fireState, severity);
  }, [liveData, severity]);

  if (liveLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48 rounded-xl bg-slate-900/10 dark:bg-slate-100/10" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-[400px] rounded-2xl bg-slate-900/10 dark:bg-slate-100/10" />
          <Skeleton className="h-[400px] rounded-2xl bg-slate-900/10 dark:bg-slate-100/10" />
        </div>
      </div>
    );
  }

  if (liveError) {
    return (
      <GlassCard className="p-8 border-red-500/25 text-center max-w-lg mx-auto mt-10">
        <h3 className="font-bold text-base text-red-400 mb-2">Live Connection Error</h3>
        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          Failed to establish websocket link with ESP32 database node. Error: {liveError.message}
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Page Title & Status Subtitle */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800/40 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Activity className="text-orange-500" size={24} />
            IOT Telemetry & Watchdog Control Panel
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time environmental registers mapping and sensor line plots.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] bg-slate-950/45 px-3 py-1.5 border border-slate-850 rounded-xl text-slate-400">
          <RefreshCw size={12} className="animate-spin text-orange-500" />
          <span>LIVE SOCKET SYNC ACTIVE</span>
        </div>
      </div>

      {/* Top Section: Interactive Map + Status Badge summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* React Leaflet Map Container */}
        <div className="lg:col-span-2 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-350">
            <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px]">
              <Map size={14} className="text-orange-500" />
              GIS Satellite Tracker
            </span>
            <span className="font-semibold text-[10px] uppercase text-slate-500">
              Kolkata Sector V Coordinates
            </span>
          </div>
          <DeviceMap deviceData={liveData} deviceName="Primary ESP32 Node" />
        </div>

        {/* Device Configuration Summary Card */}
        <div className="space-y-2">
          <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-350">
            <MapPin size={14} className="text-orange-500" />
            Device Registration Details
          </span>
          <GlassCard className="h-[400px] flex flex-col justify-between border-slate-800/10">
            <div className="space-y-4">
              <div>
                <span className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-1">Device Name</span>
                <p className="text-sm font-extrabold text-white">Primary ESP32 Node</p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: esp32_sec5_01</p>
              </div>

              <div>
                <span className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-1">Building Placement</span>
                <p className="text-xs font-semibold text-slate-200">{demoMetrics.roomMetadata.buildingName}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{demoMetrics.roomMetadata.floor}, {demoMetrics.roomMetadata.roomNumber}</p>
              </div>

              <div>
                <span className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-1">GPS Lock Coords</span>
                <p className="text-xs font-semibold text-slate-200">
                  {liveData?.gpsFix 
                    ? `${liveData.latitude.toFixed(5)}° N, ${liveData.longitude.toFixed(5)}° E` 
                    : 'Searching Satellite Fix...'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Satellites Connected: {liveData?.satellites || 0}</p>
              </div>

              <div>
                <span className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-1">Telemetry Severity Status</span>
                <div className="mt-1">
                  <StatusBadge status={severityBadgeConfig.status} label={severityBadgeConfig.label} />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-500/10 flex items-center justify-between text-xs">
              <div className="flex flex-col">
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Last Synced</span>
                <span className="font-semibold text-slate-300 font-mono mt-0.5">{relativeTime}</span>
              </div>
              
              {liveData?.openStreetMapLink && (
                <a
                  href={liveData.openStreetMapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 bg-white/5 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-[11px] font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer decoration-transparent"
                >
                  <ExternalLink size={12} />
                  <span>OpenStreetMap</span>
                </a>
              )}
            </div>
          </GlassCard>
        </div>

      </div>

      {/* Middle Section: Detailed Environmental Sensor Registers */}
      <div className="space-y-2">
        <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-350">
          <Activity size={14} className="text-orange-500" />
          Active Environmental Sensor Registers
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          
          {/* Temperature */}
          <GlassCard className="p-4 flex flex-col justify-between border-slate-800/10">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[9px] font-bold uppercase tracking-wider">Temp</span>
              <Thermometer size={14} className="text-orange-500" />
            </div>
            <div>
              <p className="text-xl font-extrabold font-mono text-white tabular-nums">{liveData?.temperature.toFixed(1) || '0.0'}°C</p>
              <span className="text-[8px] text-slate-500 font-semibold uppercase mt-1 block">Hardware Sensor</span>
            </div>
          </GlassCard>

          {/* Humidity */}
          <GlassCard className="p-4 flex flex-col justify-between border-slate-800/10">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[9px] font-bold uppercase tracking-wider">Humidity</span>
              <Droplets size={14} className="text-emerald-450" />
            </div>
            <div>
              <p className="text-xl font-extrabold font-mono text-white tabular-nums">{liveData?.humidity.toFixed(0) || '0'}%</p>
              <span className="text-[8px] text-slate-500 font-semibold uppercase mt-1 block">Hardware Sensor</span>
            </div>
          </GlassCard>

          {/* Gas PPM */}
          <GlassCard className="p-4 flex flex-col justify-between border-slate-800/10">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[9px] font-bold uppercase tracking-wider">Gas</span>
              <Wind size={14} className="text-cyan-400" />
            </div>
            <div>
              <p className="text-xl font-extrabold font-mono text-white tabular-nums">{liveData?.gas || '0'} ppm</p>
              <span className="text-[8px] text-slate-500 font-semibold uppercase mt-1 block">Hardware Sensor</span>
            </div>
          </GlassCard>

          {/* Derived Smoke */}
          <GlassCard className="p-4 flex flex-col justify-between border-slate-800/10">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[9px] font-bold uppercase tracking-wider">Smoke</span>
              <Wind size={14} className="text-pink-400" />
            </div>
            <div>
              <p className="text-xl font-extrabold font-mono text-white tabular-nums">{smoke.toFixed(1)}%</p>
              <span className="text-[8px] text-slate-500 font-semibold uppercase mt-1 block">Derived Formula</span>
            </div>
          </GlassCard>

          {/* Flame Pin */}
          <GlassCard className="p-4 flex flex-col justify-between border-slate-800/10">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[9px] font-bold uppercase tracking-wider">Flame Sensor</span>
              <Flame size={14} className="text-red-500" />
            </div>
            <div>
              <p className={`text-sm font-extrabold uppercase ${liveData?.flame ? 'text-red-500 font-black animate-pulse' : 'text-slate-400'}`}>
                {liveData?.flame ? 'TRIGGERED' : 'CLEAR'}
              </p>
              <span className="text-[8px] text-slate-500 font-semibold uppercase mt-1 block">IR Hardware Pin</span>
            </div>
          </GlassCard>

          {/* Demo Battery */}
          <GlassCard className="p-4 flex flex-col justify-between border-slate-800/10">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[9px] font-bold uppercase tracking-wider">Battery</span>
              <Battery size={14} className="text-green-500" />
            </div>
            <div>
              <p className="text-xl font-extrabold font-mono text-white tabular-nums">{demoMetrics.batteryLevel.toFixed(1)}%</p>
              <span className="text-[8px] text-slate-500 font-semibold uppercase mt-1 block">DEMO VALUE</span>
            </div>
          </GlassCard>

        </div>
      </div>

      {/* Bottom Section: Real-time Recharts line curves */}
      <div className="space-y-2">
        <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-350">
          <Activity size={14} className="text-orange-500" />
          Rolling Sensor Time Series
        </span>
        <LiveCharts historyData={historyData} />
      </div>

    </div>
  );
}
