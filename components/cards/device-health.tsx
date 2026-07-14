'use client';

import React from 'react';
import { LiveTelemetry } from '@/lib/firebase/rtdb';
import { GlassCard } from '../ui/glass-card';
import { Wifi, MapPin, Battery, Cpu, Clock, Signal } from 'lucide-react';

interface DeviceHealthProps {
  liveData: LiveTelemetry | null;
  relativeTime: string;
}

export function DeviceHealth({ liveData, relativeTime }: DeviceHealthProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      
      {/* WiFi Signal Card (Demo) */}
      <GlassCard className="p-4 flex flex-col justify-between border-slate-850">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[9px] font-bold uppercase tracking-wider">WiFi Signal</span>
          <Wifi size={14} className="text-emerald-500" />
        </div>
        <div>
          <p className="text-sm font-extrabold text-white">-68 dBm</p>
          <span className="text-[8px] text-emerald-400 font-semibold block mt-0.5">Strong Signal</span>
          <span className="text-[7px] text-slate-500 font-bold block mt-1 uppercase">DEMO METRIC</span>
        </div>
      </GlassCard>

      {/* GPS Status Card (Real + Demo) */}
      <GlassCard className="p-4 flex flex-col justify-between border-slate-850">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[9px] font-bold uppercase tracking-wider">GPS Fix</span>
          <MapPin size={14} className={liveData?.gpsFix ? 'text-emerald-500' : 'text-amber-500'} />
        </div>
        <div>
          <p className="text-sm font-extrabold text-white">
            {liveData?.gpsFix ? 'LOCKED' : 'NO FIX'}
          </p>
          <span className="text-[8px] text-slate-400 font-semibold block mt-0.5">
            Sats Locked: {liveData?.satellites || 0}
          </span>
          <span className="text-[7px] text-emerald-450 font-bold block mt-1 uppercase">REAL HARDWARE</span>
        </div>
      </GlassCard>

      {/* Last Seen Card (Real) */}
      <GlassCard className="p-4 flex flex-col justify-between border-slate-850">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[9px] font-bold uppercase tracking-wider">Last Seen</span>
          <Signal size={14} className="text-blue-500" />
        </div>
        <div>
          <p className="text-sm font-extrabold text-white truncate">{relativeTime}</p>
          <span className="text-[8px] text-slate-400 font-semibold block mt-0.5">Socket Ping</span>
          <span className="text-[7px] text-emerald-450 font-bold block mt-1 uppercase">REAL HARDWARE</span>
        </div>
      </GlassCard>

      {/* Firmware Version Card (Demo) */}
      <GlassCard className="p-4 flex flex-col justify-between border-slate-850">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[9px] font-bold uppercase tracking-wider">Firmware</span>
          <Cpu size={14} className="text-orange-500" />
        </div>
        <div>
          <p className="text-sm font-extrabold text-white">v1.2.4-stable</p>
          <span className="text-[8px] text-slate-400 font-semibold block mt-0.5">ESP32 Core v3</span>
          <span className="text-[7px] text-slate-500 font-bold block mt-1 uppercase">DEMO METRIC</span>
        </div>
      </GlassCard>

      {/* Uptime Card (Demo) */}
      <GlassCard className="p-4 flex flex-col justify-between border-slate-850">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[9px] font-bold uppercase tracking-wider">Uptime</span>
          <Clock size={14} className="text-cyan-500" />
        </div>
        <div>
          <p className="text-sm font-extrabold text-white">5d 14h 22m</p>
          <span className="text-[8px] text-slate-400 font-semibold block mt-0.5">Heap: 214KB free</span>
          <span className="text-[7px] text-slate-500 font-bold block mt-1 uppercase">DEMO METRIC</span>
        </div>
      </GlassCard>

      {/* Battery Capacity Card (Demo) */}
      <GlassCard className="p-4 flex flex-col justify-between border-slate-850">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[9px] font-bold uppercase tracking-wider">Battery</span>
          <Battery size={14} className="text-emerald-500" />
        </div>
        <div>
          <p className="text-sm font-extrabold text-white">84.5%</p>
          <span className="text-[8px] text-slate-400 font-semibold block mt-0.5">Status: Charging</span>
          <span className="text-[7px] text-slate-500 font-bold block mt-1 uppercase">DEMO METRIC</span>
        </div>
      </GlassCard>

    </div>
  );
}
