import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Flame, AlertTriangle } from 'lucide-react';

export default function StatusBanner({ fire, flame, gasAlert, tempAlert, isDarkMode }) {
  
  // Custom shake animation for fire state
  const shakeAnimation = {
    animate: {
      x: [0, -4, 4, -4, 4, 0],
      transition: {
        duration: 0.4,
        repeat: Infinity,
        repeatType: "mirror"
      }
    }
  };

  return (
    <div className="w-full mb-6 select-none">
      <AnimatePresence mode="wait">
        {fire ? (
          <motion.div
            key="fire-alert"
            variants={shakeAnimation}
            animate="animate"
            className="w-full bg-gradient-to-r from-red-600 via-orange-600 to-red-600 border border-red-500 text-white rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4"
          >
            {/* Pulsing backdrop ring */}
            <div className="absolute inset-0 bg-red-500/10 animate-pulse pointer-events-none" />

            <div className="flex items-center space-x-4 z-10">
              <div className="bg-white/20 p-3 rounded-full animate-bounce">
                <Flame size={32} className="text-white fill-white animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-wider flex items-center gap-2">
                  <AlertTriangle className="animate-pulse text-amber-300" />
                  FIRE DETECTED — ALERT ACTIVE
                </h2>
                <p className="text-sm opacity-90 font-medium">
                  {flame && "🔥 IR Flame Sensor active. "}
                  {gasAlert && "⚠️ Hazardous smoke/gas thresholds breached. "}
                  {tempAlert && "🌡️ Extreme temperatures detected. "}
                  SMS dispatch trigger sent to emergency contacts.
                </p>
              </div>
            </div>

            <div className="px-5 py-2 bg-black/30 border border-white/20 rounded-xl text-xs font-bold uppercase tracking-widest animate-pulse z-10">
              Emergency Mode Active
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="system-safe"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`w-full border rounded-2xl p-4 sm:p-5 shadow-lg relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4 transition-colors duration-300 ${
              isDarkMode 
                ? 'bg-gradient-to-r from-emerald-950/40 via-teal-950/40 to-emerald-950/40 border-emerald-500/20 text-emerald-300' 
                : 'bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-full ${isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-100'}`}>
                <ShieldCheck size={28} className="text-emerald-500 fill-emerald-500/20" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                  SYSTEM MONITORING: ALL CLEAR
                </h2>
                <p className={`text-xs sm:text-sm ${isDarkMode ? 'text-emerald-400/80' : 'text-emerald-700/80'}`}>
                  All environmental and fire risk factors are within normal thresholds.
                </p>
              </div>
            </div>

            <div className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border ${
              isDarkMode 
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' 
                : 'bg-emerald-100 border-emerald-200 text-emerald-800'
            }`}>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              Normal Safe State
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
