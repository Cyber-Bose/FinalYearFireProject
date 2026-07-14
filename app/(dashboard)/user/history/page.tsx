'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { pastIncidents } from '@/lib/data/past-incidents';
import { GlassCard } from '@/components/ui/glass-card';
import { motion } from 'framer-motion';
import { Calendar, Users, ShieldCheck, Flame, BookOpen } from 'lucide-react';

// Load map dynamically to avoid SSR errors
const DeviceMap = dynamic(() => import('@/components/map/device-map'), { ssr: false });

export default function PastIncidentsPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } }
  };

  return (
    <div className="space-y-8">
      
      {/* Title */}
      <div>
        <h1 className="text-xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
          <BookOpen size={22} className="text-orange-500" />
          <span>Past Fire Incidents in Kolkata</span>
        </h1>
        <p className="text-[10px] text-slate-450 mt-1 font-semibold uppercase tracking-wider">
          A historical timeline of major fire events in Kolkata, key casualties, and structural safety lessons.
        </p>
      </div>

      {/* Kolkata Fire Map */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-350">Historical Risk Zoning Map</h2>
        <DeviceMap customCenter={[22.545, 88.36]} customZoom={12} />
      </div>

      {/* Vertical Timeline */}
      <div className="relative border-l border-slate-800/80 ml-4 pl-6 sm:ml-8 sm:pl-10 py-4 space-y-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="space-y-8"
        >
          {pastIncidents.map((incident, index) => (
            <motion.div key={index} variants={itemVariants} className="relative">
              
              {/* Timeline dot */}
              <span className="absolute -left-[31px] sm:-left-[47px] top-1.5 h-6 w-6 rounded-full bg-slate-900 border-2 border-orange-500 flex items-center justify-center text-orange-500 shadow-md">
                <Flame size={12} />
              </span>

              <GlassCard className="p-5 border-slate-850 hoverEffect relative flex flex-col justify-between">
                
                {/* Header metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2 mb-3">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                      {incident.title}
                    </h3>
                    <div className="flex items-center gap-4 text-[9px] font-mono text-slate-500">
                      <div className="flex items-center gap-1">
                        <Calendar size={11} />
                        <span>{incident.date}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users size={11} />
                        <span>{incident.casualties}</span>
                      </div>
                    </div>
                  </div>

                  <span className={`text-[7px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                    incident.category === 'hospital' ? 'bg-red-500/20 text-red-400 border border-red-500/20' :
                    incident.category === 'market' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/20' :
                    incident.category === 'industrial' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20' :
                    'bg-slate-700/40 text-slate-450 border border-slate-700/30'
                  }`}>
                    {incident.category}
                  </span>
                </div>

                {/* Narrative */}
                <p className="text-xs text-slate-350 leading-relaxed font-semibold italic mb-4">
                  {incident.description}
                </p>

                {/* Lessons / Takeaways Box */}
                <div className="p-3 bg-orange-500/5 border border-orange-500/10 rounded-xl flex items-start gap-2.5">
                  <div className="p-1 bg-orange-500/20 text-orange-400 rounded-lg shrink-0 mt-0.5">
                    <ShieldCheck size={12} />
                  </div>
                  <div>
                    <span className="block text-[8px] font-extrabold uppercase tracking-widest text-orange-400">Safety takeaway / Building code</span>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-medium mt-0.5">
                      {incident.lessons}
                    </p>
                  </div>
                </div>

              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>

    </div>
  );
}
