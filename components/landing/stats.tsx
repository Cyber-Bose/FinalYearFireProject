'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';

interface StatItem {
  value: string;
  label: string;
}

export function Stats() {
  const statsList: StatItem[] = [
    { value: '< 15s', label: 'Alert Dispatch Time' },
    { value: '24/7/365', label: 'Continuous Telemetry Monitoring' },
    { value: '100%', label: 'Gateway Connection Uptime Target' },
    { value: 'Multi-Node', label: 'Zonal Hardware Coverage' },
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
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
  };

  return (
    <section id="statistics" className="py-24 px-6 bg-[#080B13] relative z-10 border-t border-white/5">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/4 h-[300px] w-[300px] bg-orange-600/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {statsList.map((stat, i) => (
            <motion.div key={i} variants={itemVariants}>
              <GlassCard className="p-6 text-center border-white/5 bg-slate-950/40 relative overflow-hidden h-36 flex flex-col justify-center gap-1 hover:border-[#ff6b00]/15 transition-all duration-300">
                <span className="text-3xl sm:text-4xl font-black text-[#ff6b00] tracking-tight block">
                  {stat.value}
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold text-slate-450 uppercase tracking-widest block mt-2">
                  {stat.label}
                </span>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
