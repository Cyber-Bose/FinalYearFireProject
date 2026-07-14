'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useLiveData, useHistory } from '@/lib/firebase/rtdb';
import { useGlobalSettings } from '@/lib/firebase/settings';
import { useNotifications } from '@/lib/firebase/notifications';
import { useAuth } from '@/lib/firebase/auth';
import { firestore } from '@/lib/firebase/config';
import { doc, updateDoc } from 'firebase/firestore';
import { SlidersHorizontal } from 'lucide-react';
import { getFireSeverity } from '@/lib/utils/severity';
import { getDemoMetrics } from '@/lib/demo/metrics';
import { predictFireRisk } from '@/lib/ai/risk';
import { generateIncidentSummary } from '@/lib/ai/summary';
import { checkMaintenanceNeeds } from '@/lib/ai/maintenance';
import { GlassCard } from '@/components/ui/glass-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useDevice } from '@/lib/devices/deviceContext';
import { exportTelemetryPDF } from '@/lib/utils/pdf';
import { ReportModal } from '@/components/ui/report-modal';
import { EmergencyOverlay } from '@/components/ui/emergency-overlay';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { 
  Thermometer, 
  Wind, 
  AlertTriangle, 
  Brain, 
  MapPin, 
  Flame, 
  ShieldCheck,
  Zap,
  Plus,
  LockKeyhole,
  FileText,
  Activity
} from 'lucide-react';

// Dynamic import Leaflet with SSR false to prevent Next.js build errors
const DeviceMap = dynamic(() => import('@/components/map/device-map'), {
  ssr: false,
  loading: () => (
    <div className="h-[240px] w-full rounded-2xl bg-slate-950 animate-pulse flex items-center justify-center border border-slate-900">
      <span className="text-[10px] text-slate-550 font-mono tracking-widest uppercase animate-pulse">Initializing GIS Maps...</span>
    </div>
  )
});

export default function UserDashboard() {
  const { selectedDeviceId, setSelectedDeviceId, selectedDevice, devices } = useDevice();
  const { data: liveData, loading: liveLoading, error: liveError } = useLiveData();
  const { history: historyData, loading: historyLoading } = useHistory();
  const { settings } = useGlobalSettings();
  const { addNotification } = useNotifications();
  const { user } = useAuth();

  const [timeTicker, setTimeTicker] = useState<number | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [tempThreshold, setTempThreshold] = useState<number>(45);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (selectedDevice && selectedDevice.thresholdValue !== undefined) {
      setTempThreshold(selectedDevice.thresholdValue);
    }
  }, [selectedDevice]);

  const handleSaveThreshold = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDevice || !user) return;
    try {
      const docRef = doc(firestore, 'devices', selectedDevice.id);
      await updateDoc(docRef, {
        thresholdValue: Number(tempThreshold),
        updatedByUid: user.uid // Securely pass actor UID for Cloud trigger
      });
      setIsSettingsModalOpen(false);
      addNotification('Settings Synchronized', `Warning threshold adjusted to ${tempThreshold}°C successfully.`, 'safe');
    } catch (err: any) {
      console.error("Failed to update threshold:", err);
      alert(`Update failed: ${err.message}`);
    }
  };

  // Refresh relative timestamps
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
    const tsMs = liveData.timestamp * 1000;
    const diffSec = Math.floor((timeTicker - tsMs) / 1000);
    if (diffSec < 10) return 'Just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    return `${diffMin}m ago`;
  }, [liveData, timeTicker, mounted]);

  const isDataStale = useMemo(() => {
    if (!liveData || !liveData.clientTimestamp) return false;
    return (Date.now() - liveData.clientTimestamp) > 30000;
  }, [liveData, timeTicker]);

  const isFireActive = liveData && !isDataStale ? (liveData.fireStatus || liveData.flame) : false;

  // Trigger auto SMS when fire is active
  useEffect(() => {
    if (!isFireActive || !liveData) return;

    // Throttle triggers to prevent spam (e.g. once every 2 minutes per device)
    const throttleKey = `last_sms_${selectedDeviceId}`;
    const lastSent = sessionStorage.getItem(throttleKey);
    const now = Date.now();
    if (lastSent && now - Number(lastSent) < 60000 * 2) {
      return;
    }
    sessionStorage.setItem(throttleKey, now.toString());

    // Send auto SMS alert via background fetch
    const triggerAutoSms = async () => {
      try {
        const response = await fetch('/api/alerts/sms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            deviceId: selectedDeviceId,
            location: `${selectedDevice.name || 'Zone A-1'} (${selectedDevice.building || ''}, Floor: ${selectedDevice.floor || ''}, Room: ${selectedDevice.room || ''})`,
            temperature: liveData.temperature,
            gasLevel: liveData.gas,
            severityText: liveData.temperature > 52 || liveData.gas > 1100 ? 'Critical' : 'High',
            fireType: liveData.flame ? 'Flame Detected' : 'Gas & Smoke Leakage',
            alarmDuration: 'Auto triggered by sensor outbreak'
          })
        });
        const res = await response.json();
        console.log("Auto-SMS response:", res);
        addNotification(
          'Auto SMS Alert',
          `Emergency broadcast sent automatically to device contacts. Status: ${res.message}`,
          'warning'
        );
      } catch (err) {
        console.error("Auto SMS broadcast failed:", err);
      }
    };

    triggerAutoSms();
  }, [isFireActive, liveData, selectedDeviceId, selectedDevice, addNotification]);

  const demoData = useMemo(() => {
    return getDemoMetrics(isFireActive);
  }, [isFireActive]);

  // Derived fire severity status
  const severityStatus = useMemo(() => {
    if (!liveData || isDataStale) return 'safe';
    const sev = getFireSeverity(liveData.flame, liveData.gas, liveData.temperature, settings);
    if (sev === 'Critical' || sev === 'High') return 'critical';
    if (sev === 'Medium' || sev === 'Low') return 'warning';
    return 'safe';
  }, [liveData, settings, isDataStale]);

  const fireRisk = useMemo(() => predictFireRisk(historyData), [historyData]);
  const incidentSummary = useMemo(() => generateIncidentSummary(liveData, demoData.roomMetadata), [liveData, demoData]);
  const maintenanceRec = useMemo(() => checkMaintenanceNeeds(historyData), [historyData]);

  // Status mapping
  const riskBadgeConfig = {
    'Low': { status: 'safe' as const, label: 'Low Risk' },
    'Medium': { status: 'warning' as const, label: 'Medium Risk' },
    'High': { status: 'warning' as const, label: 'High Risk' },
    'Critical': { status: 'critical' as const, label: 'Critical Risk' }
  }[fireRisk] || { status: 'safe' as const, label: 'Low Risk' };

  // Sparkline data mappings
  const sparklineData = useMemo(() => {
    return historyData.slice(-10).map((h) => ({
      temp: h.temperature,
      humidity: h.humidity,
      gas: h.gas,
      time: new Date(h.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));
  }, [historyData]);

  const gaugeColor = useMemo(() => {
    return severityStatus === 'critical' ? '#ff2a00' : severityStatus === 'warning' ? '#ff9000' : '#00ff66';
  }, [severityStatus]);

  const handleDownloadReport = () => {
    exportTelemetryPDF(selectedDevice, liveData, historyData);
  };

  if (liveLoading || historyLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl bg-slate-900/10 dark:bg-slate-100/15" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl bg-slate-900/10 dark:bg-slate-100/15" />
          ))}
        </div>
      </div>
    );
  }

  if (liveError) {
    return (
      <GlassCard className="p-8 border-red-500/25 text-center max-w-lg mx-auto mt-10 animate-shake">
        <AlertTriangle className="mx-auto text-red-500 mb-3" size={32} />
        <h3 className="font-bold text-base text-red-400 mb-2">RTDB Connection Error</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Unable to establish live connection with the Firebase Realtime Database. Error description: {liveError.message}
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans bg-background min-h-screen text-foreground transition-colors duration-300">
      <EmergencyOverlay isCritical={severityStatus === 'critical'} />
      
      {/* Dynamic Device Selector Tab Strip */}
      <div className="flex border-b border-slate-900 gap-6 pb-2 items-center">
        {devices.map((d) => (
          <button
            key={d.id}
            onClick={() => setSelectedDeviceId(d.id)}
            className={cn(
              "text-[10px] font-extrabold uppercase tracking-widest pb-2 transition-all border-b-2 cursor-pointer",
              selectedDeviceId === d.id
                ? "border-[#ff6b00] text-[#ff6b00]"
                : "border-transparent text-slate-500 hover:text-slate-350"
            )}
          >
            {d.isReal ? "• HOME HUB (LIVE)" : d.name.toUpperCase() + " (DEMO)"}
          </button>
        ))}
      </div>

      {/* COOL & IMMERSIVE HERO SECTION */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative bg-gradient-to-br from-black via-[#0a0705] to-black border border-[#ff6b00]/15 rounded-3xl p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(255,107,0,0.04)]"
      >
        {/* Abstract background particle shape */}
        <div className="absolute right-0 top-0 h-96 w-96 bg-[#ff6b00]/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute left-0 bottom-0 h-40 w-40 bg-[#00ff66]/2 blur-[80px] rounded-full pointer-events-none" />

        <div className="space-y-4 max-w-xl text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff6b00]/10 border border-[#ff6b00]/20 text-[9px] font-black uppercase tracking-widest text-[#ff6b00]">
            <Zap size={10} className="animate-pulse" />
            <span>Kolkata Public Safety Command</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-wider text-white leading-tight">
            Civic Threat Shield & Outbreak Monitor
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed font-semibold">
            Engage with real-time hardware telemetry streams. Upload live hazard coordinates, media files, and active descriptions to trigger instant notifications to safety headquarters.
          </p>
          
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="px-5 py-3 bg-[#ff6b00] hover:bg-[#ff8833] text-black font-extrabold text-xs rounded-xl flex items-center gap-2 transition active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(255,107,0,0.15)]"
            >
              <Plus size={15} className="stroke-[2.5]" />
              <span>Report Active Outbreak</span>
            </button>
            <a
              href="#tracker-map"
              className="px-5 py-3 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 font-extrabold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer"
            >
              <MapPin size={14} />
              <span>Explore Outbreaks Map</span>
            </a>
            <button
              onClick={() => setIsSettingsModalOpen(true)}
              className="px-5 py-3 bg-slate-950 border border-slate-800 hover:bg-slate-950/80 hover:border-slate-700 text-slate-300 font-extrabold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer"
            >
              <SlidersHorizontal size={14} />
              <span>Device Settings</span>
            </button>
          </div>
        </div>

        {/* Live System Uptime Monitor HUD */}
        <div className="p-5 bg-slate-950/60 border border-slate-900/60 rounded-2xl flex flex-col justify-between w-64 h-40 relative overflow-hidden backdrop-blur shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Gateway Health</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#00ff66] animate-ping" />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-extrabold text-slate-400">Twilio SMS Dispatches</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-white font-mono tracking-tight">ACTIVE</span>
            </div>
          </div>
          <div className="border-t border-slate-900 pt-2.5 flex items-center justify-between text-[9px] text-slate-500 font-mono">
            <span>PING: 14ms</span>
            <span>SIMULATOR: ONLINE</span>
          </div>
        </div>
      </motion.div>

      {/* Main Dashboard Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column (Main Metrics) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* OVERALL FIRE RISK Hero Panel */}
          <div className="p-6 rounded-2xl bg-[#050505] border border-slate-900/60 shadow-lg flex items-center justify-between gap-5 relative overflow-hidden">
            <div className="space-y-3.5">
              <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">
                Overall Zonal Safety Meter
              </span>
              <div className="flex items-baseline gap-2.5">
                <span className={cn(
                  "text-3xl font-black uppercase tracking-wider",
                  severityStatus === 'critical' ? 'text-[#ff2a00] animate-pulse' :
                  severityStatus === 'warning' ? 'text-[#ff9000]' : 'text-[#00ff66]'
                )}>
                  {severityStatus === 'critical' ? 'CRITICAL ALERT' :
                   severityStatus === 'warning' ? 'WARNING ACTIVE' : 'SAFE'}
                </span>
                <span className="text-xs text-slate-500 font-extrabold uppercase tracking-wider">
                  {severityStatus === 'safe' ? '100% OPERATIONAL' : 'ANOMALY DETECTED'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-655"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <span>Last Updated: {relativeTime} {isDataStale && <span className="text-red-500 font-bold ml-1.5 animate-pulse">[DEVICE OFFLINE / INACTIVE]</span>}</span>
              </div>
            </div>

            {/* Circular Gauge Status Indicator */}
            <div className="relative flex items-center justify-center h-24 w-24 shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  className="stroke-[#0e0e0e]"
                  strokeWidth="5"
                  fill="transparent"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke={gaugeColor}
                  strokeWidth="5"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 40}
                  strokeDashoffset={2 * Math.PI * 40 * (severityStatus === 'safe' ? 0.0 : 0.4)}
                  className="transition-all duration-700"
                  style={{
                    filter: `drop-shadow(0 0 8px ${gaugeColor}40)`
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                {severityStatus === 'critical' ? (
                  <AlertTriangle size={24} className="text-[#ff2a00] animate-pulse" />
                ) : (
                  <LockKeyhole size={20} style={{ color: gaugeColor, filter: `drop-shadow(0 0 6px ${gaugeColor})` }} />
                )}
              </div>
            </div>
          </div>

          {/* 4 Sensor Metric Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            {/* TEMPERATURE Card */}
            <div className="p-5 rounded-2xl bg-[#050505] border border-slate-900 shadow-md relative flex flex-col justify-between h-36 overflow-hidden hover:border-[#ff6b00]/30 transition group">
              <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-[#ff6b00] shadow-[0_0_8px_#ff6b00]" />
              <div className="space-y-1">
                <span className="block text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1 group-hover:text-slate-350 transition">
                  <Thermometer size={12} className="text-slate-400" />
                  Temperature
                </span>
                <div className="flex items-baseline">
                  <span className="text-3xl font-black tracking-tight text-white">
                    {liveData?.temperature || 0}
                  </span>
                  <span className="text-sm font-bold text-slate-500 ml-0.5">°c</span>
                </div>
              </div>

              {/* Smooth Custom Wave Graphic */}
              <div className="h-10 w-full mt-2 select-none pointer-events-none">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData}>
                    <Area type="monotone" dataKey="temp" stroke="#ff6b00" fill="transparent" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* HUMIDITY Card */}
            <div className="p-5 rounded-2xl bg-[#050505] border border-slate-900 shadow-md relative flex flex-col justify-between h-36 overflow-hidden hover:border-[#00ff66]/30 transition group">
              <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-[#00ff66] shadow-[0_0_8px_#00ff66]" />
              <div className="space-y-1">
                <span className="block text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1 group-hover:text-slate-350 transition">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-11-7-11S5 10.7 5 15a7 7 0 0 0 7 7z"/></svg>
                  Humidity
                </span>
                <div className="flex items-baseline">
                  <span className="text-3xl font-black tracking-tight text-white">
                    {liveData?.humidity || 0}
                  </span>
                  <span className="text-sm font-bold text-slate-500 ml-0.5">%</span>
                </div>
              </div>

              {/* Wavy Sparkline */}
              <div className="h-10 w-full mt-2 select-none pointer-events-none">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData}>
                    <Area type="monotone" dataKey="humidity" stroke="#00ff66" fill="transparent" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* GAS/SMOKE Card */}
            <div className="p-5 rounded-2xl bg-[#050505] border border-slate-900 shadow-md relative flex flex-col justify-between h-36 overflow-hidden hover:border-[#ff2a00]/30 transition group">
              <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-[#ff2a00] shadow-[0_0_8px_#ff2a00]" />
              <div className="space-y-1">
                <span className="block text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1 group-hover:text-slate-350 transition">
                  <Wind size={12} className="text-slate-400" />
                  Gas / Smoke
                </span>
                <div className="flex items-baseline">
                  <span className="text-3xl font-black tracking-tight text-white">
                    {liveData?.gas || 0}
                  </span>
                  <span className="text-xs font-bold text-slate-500 ml-1 uppercase">ppm</span>
                </div>
              </div>

              {/* Rising Slope Sparkline */}
              <div className="h-10 w-full mt-2 select-none pointer-events-none">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData}>
                    <Area type="monotone" dataKey="gas" stroke="#ff2a00" fill="transparent" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* FLAME Card */}
            <div className="p-5 rounded-2xl bg-[#050505] border border-slate-900 shadow-md relative flex flex-col justify-between h-36 overflow-hidden hover:border-[#00ff66]/30 transition group">
              <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-[#00ff66] shadow-[0_0_8px_#00ff66]" />
              <div className="space-y-1">
                <span className="block text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1 group-hover:text-slate-350 transition">
                  <Flame size={12} className="text-slate-400" />
                  Flame
                </span>
                <div className="flex items-baseline pt-1">
                  <span className={cn(
                    "text-xl font-black uppercase tracking-wider animate-pulse",
                    liveData?.flame ? 'text-[#ff2a00]' : 'text-[#00ff66]'
                  )}>
                    {liveData?.flame ? 'DETECTED' : 'NONE'}
                  </span>
                </div>
              </div>
              
              <div className="border border-dashed border-slate-900 rounded-lg p-2 text-[9px] text-slate-600 font-mono tracking-widest uppercase text-center bg-slate-950/20 mt-4 select-none">
                {liveData?.flame ? "CRITICAL EMERGENCY" : "DEDICATED WATCHDOG ACTIVE"}
              </div>
            </div>

          </div>

        </div>

        {/* Right Column (Side Panels) */}
        <div className="space-y-6">
          
          {/* GAS LEVELS (1H) Area Chart Widget */}
          <div className="p-5 rounded-2xl bg-[#050505] border border-slate-900 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Gas Levels (1H)
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff2a00] shadow-[0_0_6px_#ff2a00]" />
            </div>
            
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                  <defs>
                    <linearGradient id="pinkGasGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff2a00" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#ff2a00" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="gas"
                    stroke="#ff2a00"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#pinkGasGrad)"
                    dot={false}
                    isAnimationActive={true}
                  />
                  <XAxis dataKey="time" hide />
                  <YAxis hide />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Satellite Map Preview - full width */}
        <div id="tracker-map" className="lg:col-span-3 p-5 rounded-2xl bg-[#050505] border border-slate-900 shadow-md space-y-3">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
            <span className="flex items-center gap-1">
              <MapPin size={11} className="text-[#ff6b00]" />
              Tracker Map
            </span>
            <span className="text-[#00ff66] font-mono font-bold">NODE A-1</span>
          </div>
          
          <div className="w-full rounded-xl overflow-hidden border border-slate-900 bg-slate-955 shadow-inner">
            <DeviceMap customZoom={14} />
          </div>
        </div>

      </div>

      {/* Zonal AI Analytics & History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        
        {/* AI Zonal Diagnostics */}
        <div className="lg:col-span-2 space-y-4">
          <span className="flex items-center gap-1.5 font-black uppercase tracking-widest text-[9px] text-slate-450">
            <Brain size={14} className="text-[#ff6b00]" />
            AI Zonal Diagnostics
          </span>
          <GlassCard className="border-[#ff6b00]/10 relative overflow-hidden border-t-2 border-t-[#ff6b00]/30 bg-gradient-to-br from-slate-950/20 to-[#ff6b00]/5 p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs font-medium">
              <div className="space-y-1.5">
                <span className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider">Risk Forecast</span>
                <div className="mt-1">
                  <StatusBadge status={riskBadgeConfig.status} label={riskBadgeConfig.label} />
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider">Automated Summary</span>
                <p className="text-slate-300 leading-relaxed font-semibold">{incidentSummary}</p>
              </div>
              <div className="space-y-1.5">
                <span className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider">Safety Advice</span>
                <p className="text-slate-300 leading-relaxed font-semibold">{maintenanceRec}</p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Telemetry Exporter */}
        <div className="space-y-4">
          <span className="flex items-center gap-1.5 font-black uppercase tracking-widest text-[9px] text-slate-450">
            <FileText size={14} className="text-[#ff6b00]" />
            Telemetry Download
          </span>
          <GlassCard className="p-5 flex flex-col justify-between h-[115px] border-slate-900">
            <div className="text-[10px] text-slate-450 font-semibold leading-relaxed">
              Export official PDF logs of this telemetry node's live readings for safety audit requirements.
            </div>
            <button
              onClick={handleDownloadReport}
              className="w-full py-2.5 bg-gradient-to-r from-[#ff6b00] to-[#ff2a00] hover:from-[#ff8833] hover:to-[#ff5033] text-black font-extrabold text-xs rounded-xl shadow-lg transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <FileText size={13} />
              <span>Download Node PDF</span>
            </button>
          </GlassCard>
        </div>

      </div>

      <ReportModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} />

      {isSettingsModalOpen && selectedDevice && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-md border-slate-850 p-6 text-left" delay={0}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-white">Device Settings Control</h3>
              <button 
                onClick={() => setIsSettingsModalOpen(false)} 
                className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
            
            <div className="space-y-4 text-xs text-slate-300">
              <div className="p-3.5 bg-slate-950/40 rounded-xl border border-slate-900 leading-relaxed text-[11px] space-y-1">
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Device Name</span>
                  <span className="text-white font-extrabold">{selectedDevice.name}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mt-2">Location placement</span>
                  <span className="text-slate-200">{selectedDevice.building}, {selectedDevice.floor}, {selectedDevice.room}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-2.5 bg-black/20 rounded-xl border border-slate-900">
                  <span className="text-[8px] font-extrabold text-slate-500 block uppercase">Alert Limit</span>
                  <span className="text-slate-200 font-mono font-bold text-[13px]">{selectedDevice.alertLimit ?? '--'}</span>
                </div>
                <div className="p-2.5 bg-black/20 rounded-xl border border-slate-900">
                  <span className="text-[8px] font-extrabold text-slate-500 block uppercase">Calibration Offset</span>
                  <span className="text-slate-200 font-mono font-bold text-[13px]">{selectedDevice.calibrationValue ?? '0'}</span>
                </div>
              </div>

              <div className="bg-yellow-500/5 border border-yellow-500/10 p-3 rounded-xl">
                <p className="text-[9px] font-bold uppercase tracking-wider text-yellow-400 leading-relaxed">
                  ⚠️ Permissions: You can only adjust the alarm threshold trigger for this hardware stream. All other configuration properties require Station Master authorization tiers.
                </p>
              </div>

              <form onSubmit={handleSaveThreshold} className="space-y-3.5 pt-1.5">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-450 mb-1.5">
                    Temperature Threshold Trigger (°C)
                  </label>
                  <input
                    type="number"
                    required
                    min="20"
                    max="100"
                    value={tempThreshold}
                    onChange={(e) => setTempThreshold(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white font-mono text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#ff6b00] hover:bg-[#ff8833] text-black font-extrabold rounded-xl transition active:scale-95 cursor-pointer text-xs"
                >
                  Save Settings Threshold
                </button>
              </form>
            </div>
          </GlassCard>
        </div>
      )}

    </div>
  );
}
