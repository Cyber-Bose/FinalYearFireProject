'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Brain, Bell, Flame, MapPin, PhoneCall } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';

interface FeatureItem {
  title: string;
  desc: string;
  icon: React.ComponentType<any>;
}

export function Features() {
  const featuresList: FeatureItem[] = [
    {
      title: 'Real-Time Sensor Monitoring',
      desc: 'Instant access to high-precision hardware telemetry streams including temperature, humidity, gas, and flame.',
      icon: Activity,
    },
    {
      title: 'AI Risk Prediction',
      desc: 'Deep learning classification models analyzing historical trends to output Low, Medium, High, or Critical fire alerts.',
      icon: Brain,
    },
    {
      title: 'Instant SMS Alerts',
      desc: 'Twilio-powered automated dispatch broadcasts targeting emergency contacts immediately upon outbreak confirmations.',
      icon: Bell,
    },
    {
      title: 'Crowdsourced Reporting',
      desc: 'Empower public operators to submit real-time threat hazard coordinates, descriptions, and verification media.',
      icon: Flame,
    },
    {
      title: 'Geospatial Mapping',
      desc: 'Interactive GIS maps layering sensor nodes, coordinates, active hazard zones, and dispatch logistics.',
      icon: MapPin,
    },
    {
      title: 'Emergency Contacts Directory',
      desc: 'Instantly connect with local fire units, emergency ambulances, disaster desks, and zonal law enforcement.',
      icon: PhoneCall,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
  };

  return (
    <section id="features" className="py-24 px-6 bg-[#080B13] relative z-10">
      {/* Subtle bottom blur */}
      <div className="absolute bottom-0 right-1/4 h-[350px] w-[350px] bg-orange-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-3">
          <span className="text-[10px] font-mono tracking-widest text-[#ff6b00] uppercase font-black">
            Platform Capabilities
          </span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Everything You Need For Zonal Safety
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto font-medium">
            Empower security dispatchers and civic operators with an enterprise SOC command center combining hardware sensors and live reports.
          </p>
        </div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {featuresList.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div key={i} variants={cardVariants}>
                <GlassCard
                  className="h-full p-6 border-white/5 hover:border-orange-500/25 bg-slate-950/40 relative overflow-hidden flex flex-col justify-between group transition-all duration-300 hover:shadow-[0_0_25px_rgba(255,107,0,0.04)]"
                  hoverEffect
                >
                  <div className="space-y-4 text-left">
                    {/* Icon container */}
                    <div className="p-3 w-12 h-12 bg-white/2 border border-white/8 text-[#ff6b00] rounded-xl flex items-center justify-center group-hover:scale-105 group-hover:border-[#ff6b00]/25 transition duration-300">
                      <Icon size={20} />
                    </div>
                    
                    <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                      {feature.title}
                    </h3>
                    <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">
                      {feature.desc}
                    </p>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
