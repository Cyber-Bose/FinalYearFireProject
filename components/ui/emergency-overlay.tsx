'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { useNotifications } from '@/lib/firebase/notifications';

interface EmergencyOverlayProps {
  isCritical: boolean;
}

export function EmergencyOverlay({ isCritical }: EmergencyOverlayProps) {
  const { isMuted } = useNotifications();
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);

  // Periodic siren sound synthesis when in critical danger mode
  useEffect(() => {
    if (!isCritical || isMuted) return;

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    setAudioCtx(ctx);

    const interval = setInterval(() => {
      try {
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(440, ctx.currentTime + 0.4);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      } catch (e) {
        console.warn('Audio contextual sweep blocked:', e);
      }
    }, 1200);

    return () => {
      clearInterval(interval);
      ctx.close();
    };
  }, [isCritical, isMuted]);

  return (
    <AnimatePresence>
      {isCritical && (
        <>
          {/* Top Scrolling Emergency Marquee */}
          <motion.div 
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-50 bg-[#ff2a00] text-black font-black text-xs py-2 shadow-[0_4px_30px_rgba(255,42,0,0.4)] overflow-hidden select-none border-b border-black/25 flex items-center"
          >
            <div className="w-full flex whitespace-nowrap animate-marquee">
              <span className="mx-4 flex items-center gap-2">
                <AlertTriangle size={14} className="animate-bounce" />
                <span>CRITICAL FIRE INCIDENT ACTIVE - SMS DISPATCH TRANSMITTED - EVACUATE ZONE A-1</span>
              </span>
              <span className="mx-4 flex items-center gap-2">
                <ShieldAlert size={14} className="animate-bounce" />
                <span>CRITICAL FIRE INCIDENT ACTIVE - SMS DISPATCH TRANSMITTED - EVACUATE ZONE A-1</span>
              </span>
              <span className="mx-4 flex items-center gap-2">
                <AlertTriangle size={14} className="animate-bounce" />
                <span>CRITICAL FIRE INCIDENT ACTIVE - SMS DISPATCH TRANSMITTED - EVACUATE ZONE A-1</span>
              </span>
              <span className="mx-4 flex items-center gap-2">
                <ShieldAlert size={14} className="animate-bounce" />
                <span>CRITICAL FIRE INCIDENT ACTIVE - SMS DISPATCH TRANSMITTED - EVACUATE ZONE A-1</span>
              </span>
            </div>
          </motion.div>

          {/* Glowing Ambient Screen Flash Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.1, 0.25, 0.1] }}
            exit={{ opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="fixed inset-0 z-40 pointer-events-none border-[6px] border-[#ff2a00] shadow-[inset_0_0_80px_rgba(255,42,0,0.2)]"
          />
        </>
      )}
    </AnimatePresence>
  );
}
