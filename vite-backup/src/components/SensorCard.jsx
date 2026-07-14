import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Flame, Wind, Thermometer, Droplets } from 'lucide-react';

// Custom CountUp hook for smooth value animations
function AnimatedValue({ value, precision = 0 }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = displayValue;
    const end = parseFloat(value) || 0;
    if (start === end) return;

    const duration = 1000; // 1 second transition
    const startTime = performance.now();

    const update = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out quad formula
      const ease = progress * (2 - progress);
      const current = start + (end - start) * ease;
      
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        setDisplayValue(end);
      }
    };

    requestAnimationFrame(update);
  }, [value]);

  return <span>{displayValue.toFixed(precision)}</span>;
}

export default function SensorCard({ type, value, isDarkMode }) {
  let title = '';
  let icon = null;
  let statusColor = 'text-emerald-500';
  let cardBorderGlow = '';
  let statusText = 'SAFE';
  let unit = '';
  let precision = 0;
  
  // Custom micro-animations
  let customVisualEffect = null;

  switch (type) {
    case 'flame':
      title = 'Flame Detector';
      unit = '';
      const hasFlame = value === true;
      statusText = hasFlame ? 'FLAME DETECTED' : 'NO FLAME';
      statusColor = hasFlame ? 'text-red-500' : 'text-emerald-500';
      cardBorderGlow = hasFlame 
        ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-pulse-glow-alert' 
        : 'border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.05)]';
      
      icon = (
        <div className={`p-3 rounded-xl transition-colors duration-300 ${hasFlame ? 'bg-red-500/20' : isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-100'}`}>
          <Flame 
            size={24} 
            className={`transition-all duration-300 ${
              hasFlame 
                ? 'text-red-500 fill-red-500 animate-flicker' 
                : 'text-emerald-500'
            }`} 
          />
        </div>
      );

      customVisualEffect = hasFlame && (
        <div className="absolute top-2 right-2 flex space-x-1">
          <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
        </div>
      );
      break;

    case 'gas':
      title = 'Gas Level (MQ2)';
      unit = ' PPM';
      precision = 0;
      const gasVal = parseFloat(value) || 0;
      const isGasDanger = gasVal > 1200;
      const isGasWarning = gasVal > 700 && gasVal <= 1200;

      statusText = isGasDanger ? 'CRITICAL SMOKE' : isGasWarning ? 'MODERATE GAS' : 'NORMAL';
      statusColor = isGasDanger ? 'text-red-500' : isGasWarning ? 'text-amber-500' : 'text-emerald-500';
      cardBorderGlow = isGasDanger 
        ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-pulse-glow-alert' 
        : isGasWarning 
          ? 'border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.15)] animate-pulse-glow-warn' 
          : 'border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.05)]';

      icon = (
        <div className={`p-3 rounded-xl relative overflow-hidden transition-colors duration-300 ${
          isGasDanger ? 'bg-red-500/20' : isGasWarning ? 'bg-amber-500/20' : isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-100'
        }`}>
          <Wind size={24} className={isGasDanger ? 'text-red-500' : isGasWarning ? 'text-amber-500' : 'text-emerald-500'} />
          {/* Smoke particle rising animations */}
          {(isGasDanger || isGasWarning) && (
            <>
              <span className="absolute bottom-1 left-2 h-1.5 w-1.5 bg-gray-400 rounded-full animate-rising-particle-1" />
              <span className="absolute bottom-1 left-5 h-1 w-1 bg-gray-400 rounded-full animate-rising-particle-2" />
              <span className="absolute bottom-1 left-8 h-2.5 w-2.5 bg-gray-400 rounded-full animate-rising-particle-3" />
            </>
          )}
        </div>
      );
      break;

    case 'temperature':
      title = 'Temperature';
      unit = '°C';
      precision = 1;
      const tempVal = parseFloat(value) || 0;
      const isTempDanger = tempVal > 45;
      const isTempWarning = tempVal > 35 && tempVal <= 45;

      statusText = isTempDanger ? 'EXTREME HEAT' : isTempWarning ? 'HIGH TEMP' : 'OPTIMAL';
      statusColor = isTempDanger ? 'text-red-500' : isTempWarning ? 'text-amber-500' : 'text-emerald-500';
      cardBorderGlow = isTempDanger 
        ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-pulse-glow-alert' 
        : isTempWarning 
          ? 'border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.15)] animate-pulse-glow-warn' 
          : 'border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.05)]';

      icon = (
        <div className={`p-3 rounded-xl transition-colors duration-300 ${
          isTempDanger ? 'bg-red-500/20' : isTempWarning ? 'bg-amber-500/20' : isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-100'
        }`}>
          <Thermometer 
            size={24} 
            className={`transition-transform duration-500 ${
              isTempDanger 
                ? 'text-red-500 scale-110 animate-bounce' 
                : isTempWarning 
                  ? 'text-amber-500' 
                  : 'text-emerald-500'
            }`} 
          />
        </div>
      );
      break;

    case 'humidity':
      title = 'Humidity';
      unit = '%';
      precision = 1;
      const humVal = parseFloat(value) || 0;
      const isHumWarning = humVal > 85 || humVal < 20;

      statusText = isHumWarning ? 'UNUSUAL MOISTURE' : 'STABLE';
      statusColor = isHumWarning ? 'text-amber-500' : 'text-emerald-500';
      cardBorderGlow = isHumWarning 
        ? 'border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.15)] animate-pulse-glow-warn' 
        : 'border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.05)]';

      icon = (
        <div className={`p-3 rounded-xl transition-colors duration-300 ${
          isHumWarning ? 'bg-amber-500/20' : isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-100'
        }`}>
          <Droplets 
            size={24} 
            className={`transition-all duration-300 ${
              isHumWarning 
                ? 'text-amber-500 animate-bounce' 
                : 'text-emerald-500'
            }`} 
          />
        </div>
      );
      break;

    default:
      break;
  }

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative overflow-hidden rounded-2xl p-5 border transition-all duration-300 ${
        isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
      } ${cardBorderGlow}`}
    >
      {customVisualEffect}
      
      {/* Card Header */}
      <div className="flex items-center justify-between mb-4">
        <span className={`text-xs font-semibold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          {title}
        </span>
        {icon}
      </div>

      {/* Card Body */}
      <div className="flex flex-col">
        <div className="flex items-baseline space-x-1">
          <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {type === 'flame' ? (
              value ? 'ACTIVE' : 'SAFE'
            ) : (
              <AnimatedValue value={value} precision={precision} />
            )}
          </span>
          <span className={`text-lg font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {unit}
          </span>
        </div>
        
        {/* Card Footer Status */}
        <div className={`mt-3 flex items-center text-xs font-bold uppercase tracking-wider ${statusColor}`}>
          <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
          {statusText}
        </div>
      </div>
    </motion.div>
  );
}
