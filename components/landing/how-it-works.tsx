'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';

interface StepItem {
  num: string;
  title: string;
  desc: string;
}

export function HowItWorks() {
  const steps: StepItem[] = [
    {
      num: '01',
      title: 'Sensor Threat Detection',
      desc: 'Hardware telemetry grids sample local zonal air temperature, density, and flame presence metrics continuously.',
    },
    {
      num: '02',
      title: 'AI Evaluation & Risking',
      desc: 'Local analytics engines classify historical anomalies to score threat parameters (Low, Med, High, Crit).',
    },
    {
      num: '03',
      title: 'Automated Broadcasts',
      desc: 'Twilio dispatch nodes transmit panic alerts, telemetry payloads, and GPS coordinates to responders within seconds.',
    },
    {
      num: '04',
      title: 'SOC Dispatch Coordination',
      desc: 'Safety supervisors activate alerts feed logs, verify crowdsourced photos, and coordinate emergency teams.',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
  };

  return (
    <section id="how-it-works" className="py-24 px-6 bg-[#080B13] relative z-10 border-t border-white/5">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/3 h-[400px] w-[400px] bg-[#ff6b00]/3 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-3">
          <span className="text-[10px] font-mono tracking-widest text-[#ff6b00] uppercase font-black">
            System Operations
          </span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Incident Escalation Protocol
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto font-medium">
            From initial hardware threat registration to real-time response unit mapping, Ignis-Guard streamlines critical fire emergency tasks.
          </p>
        </div>

        {/* Process Timeline Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-4 gap-8 relative"
        >
          {/* Horizontal connecting line (Desktop only) */}
          <div className="absolute top-12 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-[#ff6b00] via-[#ff8c1a] to-[#ff6b00]/20 hidden md:block z-0 pointer-events-none" />

          {steps.map((step, idx) => (
            <motion.div key={idx} variants={itemVariants} className="relative z-10 flex flex-col items-center">
              {/* Number circle */}
              <div className="relative flex items-center justify-center h-12 w-12 rounded-full bg-[#080B13] border-2 border-[#ff6b00] text-[#ff6b00] font-black text-xs shadow-[0_0_15px_rgba(255,107,0,0.2)] mb-6 transition group-hover:scale-105">
                {step.num}
              </div>

              {/* Description Card */}
              <GlassCard className="w-full p-5 border-white/5 bg-slate-950/40 text-center flex flex-col justify-between h-40">
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
                    {step.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                    {step.desc}
                  </p>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
