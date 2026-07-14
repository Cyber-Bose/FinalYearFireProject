'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export function CTA() {
  return (
    <section className="py-24 px-6 bg-[#080B13] relative z-10 border-t border-white/5 flex justify-center">
      {/* Background glow layers */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[500px] bg-orange-600/10 rounded-full blur-[130px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-4xl bg-gradient-to-br from-[#0c0f1d] via-slate-950/90 to-[#1b1008] border border-orange-500/15 rounded-3xl p-8 sm:p-12 text-center space-y-6 relative overflow-hidden shadow-2xl"
      >
        {/* Soft grid lines inside CTA */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none opacity-40" />

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff6b00]/10 border border-[#ff6b00]/20 text-[9px] font-black uppercase tracking-widest text-[#ff6b00] mx-auto shadow-[0_0_15px_rgba(255,107,0,0.1)]">
          <ShieldCheck size={11} className="animate-pulse" />
          <span>Active Command Shield</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white leading-tight">
          Ready to Protect What Matters?
        </h2>

        <p className="max-w-md mx-auto text-[11px] sm:text-xs text-slate-400 leading-relaxed font-semibold">
          Deploy hardware telemetry nodes, configure real-time notification routing gates, and monitor building risk zones instantly.
        </p>

        <div className="pt-4 flex justify-center">
          <Link
            href="/get-started"
            className="px-6 py-3.5 bg-gradient-to-r from-[#ff6b00] to-[#ff8c1a] hover:opacity-95 text-black font-black text-xs rounded-xl flex items-center gap-2 transition active:scale-[0.98] shadow-[0_0_25px_rgba(255,107,0,0.25)] uppercase tracking-wider"
          >
            <span>Activate Access Tier</span>
            <ArrowRight size={14} className="stroke-[2.5]" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
