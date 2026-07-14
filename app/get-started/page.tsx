'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Shield, Eye, ArrowRight, ArrowLeft } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { useAuth } from '@/lib/firebase/auth';

export default function GetStartedPage() {
  const router = useRouter();
  const { setGuestMode } = useAuth();

  const handleGuestAccess = () => {
    setGuestMode();
    router.push('/guest');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' as const }
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-[#080B13] text-white flex flex-col justify-between p-6 font-sans">
      {/* Background visual layers */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#0a0f24]/30 via-[#080B13] to-orange-950/15" />
      <div className="absolute -top-40 -left-40 h-[600px] w-[600px] bg-orange-600/5 rounded-full blur-[140px]" />
      <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] bg-rose-600/5 rounded-full blur-[140px]" />

      {/* Top bar back link */}
      <header className="w-full max-w-4xl mx-auto flex items-center relative z-10">
        <Link 
          href="/" 
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-200 transition font-bold"
        >
          <ArrowLeft size={14} />
          <span>Back to Landing</span>
        </Link>
      </header>

      {/* Choice Panel */}
      <main className="flex-grow flex items-center justify-center relative z-10 py-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-2xl text-center space-y-10"
        >
          <motion.div variants={itemVariants} className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-white">
              Choose Your Access Level
            </h1>
            <p className="text-xs text-slate-450 uppercase tracking-widest font-extrabold max-w-md mx-auto">
              Select your authorization tier to unlock corresponding telemetry streams and controls.
            </p>
          </motion.div>

          {/* Side by side select cards */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-xl mx-auto">
            
            {/* Admin Card */}
            <Link href="/login?role=admin" className="block text-left group">
              <GlassCard 
                className="h-full p-6 border-orange-500/10 hover:border-orange-500/30 bg-slate-950/40 relative overflow-hidden flex flex-col justify-between gap-6 hover:shadow-[0_0_30px_rgba(255,107,0,0.06)] transition-all duration-300"
                hoverEffect
                delay={0}
              >
                <div className="space-y-4">
                  <div className="p-3 w-12 h-12 bg-orange-500/10 border border-orange-500/20 text-[#ff6b00] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(255,107,0,0.1)] group-hover:scale-105 transition-transform">
                    <Shield size={22} className="animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white uppercase tracking-wider">
                      Administrator
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-2 leading-relaxed font-semibold">
                      Full system control. Modify hazard parameters, manage alert dispatches, calibrate sensors, and handle security directory contacts.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#ff6b00] group-hover:translate-x-1.5 transition-transform pt-4">
                  <span>Sign In As Admin</span>
                  <ArrowRight size={12} className="stroke-[2.5]" />
                </div>
              </GlassCard>
            </Link>

            {/* Standard User Card */}
            <Link href="/login?role=user" className="block text-left group">
              <GlassCard 
                className="h-full p-6 border-orange-500/10 hover:border-orange-500/30 bg-slate-950/40 relative overflow-hidden flex flex-col justify-between gap-6 hover:shadow-[0_0_30px_rgba(255,107,0,0.06)] transition-all duration-300"
                hoverEffect
                delay={0.15}
              >
                <div className="space-y-4">
                  <div className="p-3 w-12 h-12 bg-orange-500/10 border border-orange-500/20 text-[#ff8c1a] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(255,107,0,0.1)] group-hover:scale-105 transition-transform">
                    <Eye size={22} />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white uppercase tracking-wider">
                      Standard Operator
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-2 leading-relaxed font-semibold">
                      Live sensor mapping and safety guidelines. Access current telemetry, view local incident updates, and report active zonal hazards.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#ff8c1a] group-hover:translate-x-1.5 transition-transform pt-4">
                  <span>Sign In As Operator</span>
                  <ArrowRight size={12} className="stroke-[2.5]" />
                </div>
              </GlassCard>
            </Link>

          </motion.div>

          {/* Continue as guest */}
          <motion.div variants={itemVariants} className="pt-4">
            <button
              onClick={handleGuestAccess}
              className="px-6 py-2.5 rounded-xl border border-slate-800 bg-slate-950/20 hover:bg-slate-950/60 text-slate-400 hover:text-slate-200 transition text-[11px] font-bold tracking-wider uppercase cursor-pointer"
            >
              Continue as Guest (Read-Only)
            </button>
          </motion.div>
        </motion.div>
      </main>

      {/* Footer copyright */}
      <footer className="w-full text-center relative z-10 py-4 text-[9px] font-mono text-slate-600 uppercase tracking-widest">
        © 2026 Ignis-Guard Emergency Center • System Clearances Required
      </footer>
    </div>
  );
}
