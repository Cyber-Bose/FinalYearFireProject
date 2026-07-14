'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, Shield, Activity, Thermometer, AlertTriangle } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';

export function Hero() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut' as const,
      },
    },
  };

  return (
    <section className="relative w-full min-h-screen flex flex-col justify-center items-center overflow-hidden pt-32 pb-16 px-6 z-10 bg-[#080B13]">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 h-[500px] w-[500px] bg-orange-600/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 h-[400px] w-[400px] bg-emerald-600/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
        {/* Left Side Copy */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-7 text-left space-y-6 md:space-y-8"
        >
          {/* Eyebrow tag */}
          <motion.div variants={itemVariants} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#ff6b00]/5 border border-[#ff6b00]/25 text-[10px] font-mono tracking-widest text-[#ff6b00] uppercase">
            <span>⚡ REAL-TIME IOT MONITORING</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[1.05] text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-400"
          >
            Detect Fires<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff6b00] to-[#ff8c1a]">
              Before They Spread
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={itemVariants}
            className="max-w-xl text-xs sm:text-sm text-slate-400 leading-relaxed font-semibold"
          >
            Protecting civic infrastructure and high-density districts through multi-sensor IoT telemetry grids,
            predictive AI threat mapping, instantaneous Twilio alerts, and direct emergency dispatch dashboards.
          </motion.p>

          {/* Call to Actions */}
          <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4">
            <Link
              href="/get-started"
              className="px-6 py-3.5 bg-gradient-to-r from-[#ff6b00] to-[#ff8c1a] hover:opacity-95 text-black font-black text-xs rounded-xl flex items-center gap-2 transition active:scale-[0.98] shadow-[0_0_25px_rgba(255,107,0,0.2)] uppercase tracking-wider"
            >
              <span>Get Started</span>
              <ArrowRight size={14} className="stroke-[2.5]" />
            </Link>
            
            <Link
              href="/get-started"
              className="px-6 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-extrabold text-xs rounded-xl transition active:scale-[0.98]"
            >
              View Live Demo
            </Link>
          </motion.div>

          {/* Live stat strip */}
          <motion.div variants={itemVariants} className="pt-6 border-t border-white/5">
            <div className="inline-flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-2.5 rounded-2xl bg-slate-950/40 border border-white/5 backdrop-blur-sm text-[10px] font-mono tracking-wider text-slate-400 uppercase">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                5 Telemetry Nodes
              </span>
              <span className="text-slate-700 hidden sm:inline">•</span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                24/7 Monitoring
              </span>
              <span className="text-slate-700 hidden sm:inline">•</span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b00] animate-pulse" />
                &lt;15s Dispatch Alert Time
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Side Dashboard Preview Widget */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="lg:col-span-5 relative w-full flex items-center justify-center"
        >
          {/* Pulsing ring indicator */}
          <div className="absolute h-96 w-96 rounded-full border border-emerald-500/10 animate-pulse pointer-events-none" />
          <div className="absolute h-[420px] w-[420px] rounded-full border border-orange-500/5 animate-pulse pointer-events-none duration-3000" />

          {/* High Fidelity Glass Dashboard Widget */}
          <GlassCard className="w-full max-w-sm p-6 border-white/5 bg-slate-950/60 shadow-2xl relative z-10 space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                Zonal command feed
              </span>
              <span className="text-[8px] font-mono tracking-widest text-[#ff6b00] border border-[#ff6b00]/25 rounded px-1 bg-[#ff6b00]/5">HQ-ACTIVE</span>
            </div>

            {/* Circular telemetry gauge */}
            <div className="flex justify-between items-center bg-white/2 p-3.5 border border-white/5 rounded-2xl relative overflow-hidden">
              <div className="space-y-1 text-left">
                <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">GATEWAY HEALTH</span>
                <span className="block text-base font-extrabold text-white">Zone A-1 Status</span>
                <span className="block text-[9px] font-mono text-emerald-400">100% OPERATIONAL</span>
              </div>
              <div className="relative flex items-center justify-center h-16 w-16">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="32" cy="32" r="28" className="stroke-[#0e0e0e]" strokeWidth="3" fill="transparent" />
                  <circle cx="32" cy="32" r="28" className="stroke-emerald-500" strokeWidth="3" fill="transparent" strokeDasharray={2*Math.PI*28} strokeDashoffset={2*Math.PI*28*0.1} />
                </svg>
                <div className="absolute text-[10px] font-black text-emerald-400">SAFE</div>
              </div>
            </div>

            {/* Dynamic Telemetry Sensor rows */}
            <div className="space-y-3">
              {/* Temperature */}
              <div className="p-3 bg-white/2 border border-white/5 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Thermometer size={14} className="text-[#ff8c1a]" />
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Temperature</span>
                </div>
                <span className="text-xs font-mono font-black text-white">24.5 °C</span>
              </div>

              {/* Gas */}
              <div className="p-3 bg-white/2 border border-white/5 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-emerald-400" />
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Gas (Air Quality)</span>
                </div>
                <span className="text-xs font-mono font-black text-white">410 ppm</span>
              </div>

              {/* Flame */}
              <div className="p-3 bg-white/2 border border-white/5 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame size={14} className="text-emerald-400" />
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Flame Sensor</span>
                </div>
                <span className="text-[9px] font-black uppercase text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">NORMAL</span>
              </div>
            </div>

            {/* Simulated Twilio Alert log */}
            <div className="p-3 bg-[#ff6b00]/5 border border-[#ff6b00]/10 rounded-xl flex items-start gap-2.5">
              <Shield size={14} className="text-[#ff6b00] shrink-0 mt-0.5" />
              <div className="text-left space-y-1">
                <span className="block text-[8px] font-black text-[#ff6b00] uppercase tracking-wider">DISPATCH TELEMETRY</span>
                <p className="text-[9px] text-slate-400 leading-relaxed font-semibold">
                  Siren test completed. Twilio cellular gateway operational on local backup channels.
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </section>
  );
}
