'use client';

import React from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { Flame, ShieldAlert, HeartPulse, HelpCircle, HelpCircle as HelpIcon, ArrowRight } from 'lucide-react';

export default function FireSafetyPage() {
  const safetyRules = [
    {
      title: '1. PASS Extinguisher Protocol',
      desc: 'Use the standard fire extinguisher method: Pull safety pin, Aim at base of flame, Squeeze triggers, Sweep side-to-side.',
    },
    {
      title: '2. Low Evacuation Stance',
      desc: 'Smoke rising contains carbon monoxide. Stay low, cover mouth with wet fabric, and crawl to the nearest illuminated exit.',
    },
    {
      title: '3. Evacuation Route Drills',
      desc: 'Never use elevators during fire emergencies. Utilize designated fire stairs and assemble at the main gates.',
    },
    {
      title: '4. Stop, Drop, and Roll',
      desc: 'If clothing catches fire, immediately stop moving, drop flat to the ground, cover face with hands, and roll to smother flames.',
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="border-b border-slate-800/40 pb-4">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <HelpIcon className="text-orange-500" size={24} />
          Citizen Safety Guidelines & Evacuation Protocols
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Educational resources, fire prevention baseline measures, and emergency response evacuation guidelines.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Evacuation Protocols Card */}
        <GlassCard className="p-6 border-slate-850 space-y-4">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="text-red-500" size={16} />
            Immediate Fire Action Protocols
          </h3>
          <div className="space-y-4">
            {safetyRules.map((rule, idx) => (
              <div key={idx} className="p-3 bg-white/5 border border-slate-850 rounded-xl space-y-1">
                <h4 className="text-xs font-bold text-orange-500">{rule.title}</h4>
                <p className="text-[11px] text-slate-350 leading-relaxed font-medium">{rule.desc}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Hazard Prevention Card */}
        <div className="space-y-6">
          <GlassCard className="p-6 border-slate-850 space-y-4">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <Flame className="text-orange-500" size={16} />
              Preventative Fire Measures
            </h3>
            <div className="text-xs space-y-3 font-medium text-slate-300">
              <p className="flex items-start gap-2 leading-relaxed">
                <ArrowRight size={14} className="text-orange-550 shrink-0 mt-0.5" />
                <span>**Electrical Safety**: Do not overload power strips. Keep outlets clean and check for frayed cords.</span>
              </p>
              <p className="flex items-start gap-2 leading-relaxed">
                <ArrowRight size={14} className="text-orange-550 shrink-0 mt-0.5" />
                <span>**Clear Fire Lanes**: Keep hallways, fire doors, and exits completely unobstructed.</span>
              </p>
              <p className="flex items-start gap-2 leading-relaxed">
                <ArrowRight size={14} className="text-orange-550 shrink-0 mt-0.5" />
                <span>**Regular Audits**: Schedule periodic tests on smoke sensors, alarms, and thermistors.</span>
              </p>
            </div>
          </GlassCard>

          <GlassCard className="p-6 border-slate-850 space-y-3 text-center">
            <HelpIcon size={36} className="mx-auto text-orange-500 animate-pulse" />
            <h4 className="font-extrabold text-sm text-white">Need Building Calibration Audits?</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              If you suspect faulty wiring or sensor calibration issues on your floor, contact safety dispatchers immediately.
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
