'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { ReportModal } from '@/components/ui/report-modal';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { 
  AlertTriangle, 
  MapPin, 
  Lock, 
  Plus, 
  Zap, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

// Dynamic import Leaflet with SSR false to prevent Next.js build errors
const DeviceMap = dynamic(() => import('@/components/map/device-map'), {
  ssr: false,
  loading: () => (
    <div className="h-[450px] w-full rounded-2xl bg-slate-950 animate-pulse flex items-center justify-center border border-slate-900">
      <span className="text-[10px] text-slate-550 font-mono tracking-widest uppercase animate-pulse">Initializing GIS Maps...</span>
    </div>
  )
});

export default function GuestDashboard() {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  return (
    <div className="space-y-6 pb-12 font-sans bg-background min-h-screen text-foreground transition-colors duration-300">
      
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
            <span>Kolkata Public Safety Command (Guest View)</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-wider text-white leading-tight">
            Civic Threat Shield & Outbreak Monitor
          </h1>
          <p className="text-xs text-slate-450 leading-relaxed font-semibold">
            Observe real-time crowdsourced safety reports and map dispatches. Guests can report new hazard outbreaks directly to the safety command center. Authenticated credentials are required to view live IoT sensor hardware streams.
          </p>
          
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="px-5 py-3 bg-[#ff6b00] hover:bg-[#ff8833] text-black font-extrabold text-xs rounded-xl flex items-center gap-2 transition active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(255,107,0,0.15)] animate-pulse"
            >
              <Plus size={15} className="stroke-[2.5]" />
              <span>Report Active Outbreak</span>
            </button>
            <a
              href="#tracker-map"
              className="px-5 py-3 bg-slate-955 border border-slate-900 hover:bg-slate-900 text-slate-300 font-extrabold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer"
            >
              <MapPin size={14} />
              <span>Explore Outbreaks Map</span>
            </a>
          </div>
        </div>

        {/* Live System Uptime Monitor HUD */}
        <div className="p-5 bg-slate-950/60 border border-slate-900/60 rounded-2xl flex flex-col justify-between w-64 h-40 relative overflow-hidden backdrop-blur shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Gateway Health</span>
            <span className="h-1.5 w-1.5 rounded-full bg-slate-700 animate-pulse" />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-extrabold text-slate-500">Twilio SMS Gateway</span>
            <div className="flex items-baseline gap-1">
              <span className="text-[11px] font-black text-slate-500 font-mono tracking-tight uppercase">DISABLED (GUEST)</span>
            </div>
          </div>
          <div className="border-t border-slate-900 pt-2.5 flex items-center justify-between text-[9px] text-slate-600 font-mono">
            <span>PING: -- ms</span>
            <span>SIMULATOR: READ-ONLY</span>
          </div>
        </div>
      </motion.div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column - Restricted Panels */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Telemetry Restricted Card */}
          <GlassCard className="p-6 border-red-500/10 relative overflow-hidden bg-gradient-to-b from-[#0a0705] to-black">
            <div className="absolute top-4 right-4 text-red-500/20">
              <Lock size={40} className="stroke-[1.5]" />
            </div>
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-500/10 border border-red-500/20 text-[8px] font-bold uppercase tracking-wider text-red-400">
                <Lock size={10} />
                <span>Telemetry Locked</span>
              </div>
              <h2 className="text-sm font-black uppercase tracking-wider text-white">
                IoT Sensor Telemetry Restricted
              </h2>
              <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                Live hardware streams including temperature sensors, gas/smoke meters, alarm sirens, and diagnostic risk tools are locked under guest mode. 
              </p>
              <div className="pt-2 border-t border-slate-900">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-[#ff6b00] hover:text-[#ff8833] transition cursor-pointer"
                >
                  <span>Sign In as Station Operator</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </GlassCard>

          {/* Crowdsourced Dispatch Panel */}
          <GlassCard className="p-6 border-[#ff6b00]/10 relative overflow-hidden bg-gradient-to-b from-[#0f0a07]/20 to-black">
            <div className="absolute top-4 right-4 text-[#ff6b00]/20">
              <ShieldAlert size={40} className="stroke-[1.5]" />
            </div>
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#ff6b00]/10 border border-[#ff6b00]/20 text-[8px] font-bold uppercase tracking-wider text-[#ff6b00]">
                <ShieldAlert size={10} />
                <span>Emergency Broadcast</span>
              </div>
              <h2 className="text-sm font-black uppercase tracking-wider text-white">
                Submit Public Outbreak Report
              </h2>
              <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                Spotted a hazard? Report active fire, electrical sparks, or hazardous gas smoke leakages immediately to safety dispatchers.
              </p>
              <button
                onClick={() => setIsReportModalOpen(true)}
                className="w-full py-2.5 bg-gradient-to-r from-[#ff6b00] to-[#ff2a00] hover:from-[#ff8833] hover:to-[#ff5033] text-black font-extrabold text-xs rounded-xl shadow-lg transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus size={13} />
                <span>Report Active Outbreak</span>
              </button>
            </div>
          </GlassCard>

        </div>

        {/* Right Column - Map (Spans 2 columns on desktop) */}
        <div id="tracker-map" className="lg:col-span-2 p-5 rounded-2xl bg-[#050505] border border-slate-900 shadow-md space-y-3">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
            <span className="flex items-center gap-1">
              <MapPin size={11} className="text-[#ff6b00]" />
              Tracker Map
            </span>
            <span className="text-[#00ff66] font-mono font-bold">PUBLIC INCIDENTS</span>
          </div>
          
          <div className="w-full rounded-xl overflow-hidden border border-slate-900 bg-slate-955 shadow-inner">
            <DeviceMap customZoom={13} />
          </div>
        </div>

      </div>

      <ReportModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} />

    </div>
  );
}
