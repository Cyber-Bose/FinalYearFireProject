'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Map, Phone, AlertTriangle, ShieldCheck, Download } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';

export function DashboardPreview() {
  const bulletPoints = [
    {
      title: 'Unified Zonal Command',
      desc: 'Supervise and switch between multiple remote building sensor nodes from a single integrated headquarters command hub.',
    },
    {
      title: 'Instant Cellular Fail-safes',
      desc: 'Failsafe automated Twilio SMS alert routing dispatched to building safety managers, fire warden panels, and occupants.',
    },
    {
      title: 'Zonal Audit Exporters',
      desc: 'Instantly download signed PDF reports summarizing chronological telemetry peaks, gas leaks, and sensor health logs.',
    },
  ];

  return (
    <section id="technology" className="py-24 px-6 bg-[#080B13] relative z-10 border-t border-white/5">
      {/* Background glow */}
      <div className="absolute top-1/3 right-1/4 h-[500px] w-[500px] bg-[#ff6b00]/3 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-3">
          <span className="text-[10px] font-mono tracking-widest text-[#ff6b00] uppercase font-black">
            Platform Hub
          </span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Built for Real-Time Command
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto font-medium">
            A centralized emergency dashboard designed for sub-second threat recognition and automated SMS notification routing.
          </p>
        </div>

        {/* Core Layout Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Side: Bullet points */}
          <div className="lg:col-span-5 space-y-8 text-left">
            {bulletPoints.map((point, idx) => (
              <div key={idx} className="flex gap-4 items-start group">
                <div className="p-2.5 bg-slate-900 border border-slate-800 text-[#ff6b00] rounded-xl flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(255,107,0,0.1)] group-hover:scale-105 transition-transform duration-300">
                  <ShieldCheck size={18} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">
                    {point.title}
                  </h4>
                  <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">
                    {point.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Right Side: Floating Simulated Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 flex justify-center"
          >
            <div className="w-full max-w-2xl p-3 bg-gradient-to-br from-white/5 to-white/0 border border-white/5 rounded-2xl relative shadow-2xl overflow-hidden group hover:border-[#ff6b00]/15 transition duration-500">
              {/* Soft visual glow */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#ff6b00]/5 via-transparent to-transparent pointer-events-none" />

              {/* Glass Frame Wrapper */}
              <div className="rounded-xl overflow-hidden bg-slate-950 border border-white/5 p-4 space-y-4">
                
                {/* Dashboard simulated topbar */}
                <div className="flex justify-between items-center border-b border-white/5 pb-3 text-[9px] font-mono text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#ff2a00] animate-pulse" />
                    <span className="font-bold text-white uppercase">GATEWAY ALERT ACTIVE (ZONE A-1)</span>
                  </div>
                  <span>ACTIVE OPERATOR CONSOLE</span>
                </div>

                {/* Dashboard two-column mock grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left Mock: Dispatch Logs */}
                  <div className="space-y-3 bg-white/2 border border-white/5 p-4 rounded-xl text-left">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">TELEMETRY ANOMALIES</span>
                    
                    <div className="p-2 border border-red-500/25 bg-red-500/5 rounded-lg flex items-start gap-2">
                      <AlertTriangle size={13} className="text-red-500 mt-0.5 shrink-0" />
                      <div className="text-[9px] font-semibold text-slate-350">
                        <span className="font-extrabold text-white block">Zone A-1 Fire Sensor</span>
                        Temp exceeded threshold limit (54°C).
                      </div>
                    </div>

                    <div className="p-2 border border-orange-500/25 bg-orange-500/5 rounded-lg flex items-start gap-2">
                      <AlertTriangle size={13} className="text-[#ff8c1a] mt-0.5 shrink-0" />
                      <div className="text-[9px] font-semibold text-slate-355">
                        <span className="font-extrabold text-white block">Zone B-3 Gas Detector</span>
                        MQ gas levels rising (1140 ppm).
                      </div>
                    </div>
                  </div>

                  {/* Right Mock: Live SMS triggers */}
                  <div className="space-y-3 bg-white/2 border border-white/5 p-4 rounded-xl text-left flex flex-col justify-between">
                    <div>
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-2">SMS BROADCAST SHIELD</span>
                      <div className="space-y-2">
                        <div className="text-[9px] font-semibold text-slate-400 flex items-center justify-between">
                          <span>SMS GATEWAY:</span>
                          <span className="text-emerald-400 font-extrabold">LIVE</span>
                        </div>
                        <div className="text-[9px] font-semibold text-slate-400 flex items-center justify-between">
                          <span>ROUTED NUMBERS:</span>
                          <span className="text-white font-mono">4 ACTIVE</span>
                        </div>
                      </div>
                    </div>

                    <button className="w-full py-2 bg-gradient-to-r from-[#ff6b00] to-[#ff2a00] text-black font-extrabold text-[9px] rounded-lg tracking-wider uppercase cursor-default">
                      DISPATCH ACTIVE INCIDENT
                    </button>
                  </div>
                </div>

                {/* Simulated map graphic */}
                <div className="h-28 w-full bg-slate-900 border border-white/5 rounded-xl flex items-center justify-center text-slate-650 font-mono text-[9px] uppercase tracking-widest relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(#1e1e1e_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
                  <Map size={18} className="text-slate-600 mb-1" />
                  <div className="absolute bottom-2.5 right-3.5 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-slate-500 text-[8px] font-bold">GIS MAP STREAMS CONNECTED</span>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
