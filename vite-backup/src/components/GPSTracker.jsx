import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, Copy, Check, Radio } from 'lucide-react';

export default function GPSTracker({ gpsFix, latitude, longitude, satellites, isDarkMode }) {
  const [copied, setCopied] = useState(false);

  // Static Fallback Coord: College/Lab location
  const STATIC_LAT = 22.5726;
  const STATIC_LNG = 88.3639;

  // GPS Logic Validator
  const isValidCoord = (lat, lng) => {
    return (
      lat !== null &&
      lng !== null &&
      lat !== undefined &&
      lng !== undefined &&
      lat !== 0 &&
      lng !== 0 &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  };

  const isLive = gpsFix === true && isValidCoord(latitude, longitude);
  const currentLat = isLive ? latitude : STATIC_LAT;
  const currentLng = isLive ? longitude : STATIC_LNG;

  // Format coords representation
  const formatCoordinate = (lat, lng) => {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(6)}° ${latDir}, ${Math.abs(lng).toFixed(6)}° ${lngDir}`;
  };

  const handleCopy = () => {
    const coordString = `${currentLat.toFixed(6)}, ${currentLng.toFixed(6)}`;
    navigator.clipboard.writeText(coordString).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`rounded-2xl p-5 border transition-all duration-300 ${
        isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <span className={`text-xs font-semibold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          Location Tracking
        </span>
        
        {/* GPS Badge Status */}
        <AnimatePresence mode="wait">
          {isLive ? (
            <motion.div
              key="gps-locked"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center space-x-1.5 px-3 py-1 bg-emerald-500/15 border border-emerald-500/25 rounded-full text-[11px] font-bold text-emerald-400"
            >
              <Check size={12} className="animate-pulse" />
              <span>Live GPS Locked</span>
            </motion.div>
          ) : (
            <motion.div
              key="gps-acquiring"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center space-x-1.5 px-3 py-1 bg-amber-500/15 border border-amber-500/25 rounded-full text-[11px] font-bold text-amber-400 animate-pulse"
            >
              <Radio size={12} className="animate-spin" />
              <span>Acquiring GPS... (Fallback)</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-orange-500/10' : 'bg-orange-100'}`}>
            <MapPin size={24} className="text-orange-500 animate-bounce" />
          </div>
          <div>
            <h3 className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Device Coordinates
            </h3>
            <p className="text-sm sm:text-base font-mono font-bold mt-1 tracking-tight">
              {formatCoordinate(currentLat, currentLng)}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {/* Satellites Badge */}
          {isLive && (
            <div className={`hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono font-medium ${
              isDarkMode ? 'bg-slate-800/80 border-slate-700/50' : 'bg-slate-100 border-slate-200'
            }`}>
              <Navigation size={12} className="text-cyan-400" />
              <span>Sats: {satellites}</span>
            </div>
          )}
          
          {/* Copy coordinates to Clipboard */}
          <button
            onClick={handleCopy}
            className={`p-2.5 rounded-xl border transition-all duration-200 ${
              isDarkMode 
                ? 'bg-slate-800/60 border-slate-700/50 hover:bg-slate-700 hover:border-slate-600 text-slate-300' 
                : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600 shadow-sm'
            }`}
            title="Copy coordinates"
          >
            {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
          </button>
        </div>
      </div>

      {/* Mode Explanation Notice */}
      {!isLive && (
        <div className={`mt-4 p-2.5 rounded-xl text-xs flex items-start space-x-2 ${
          isDarkMode ? 'bg-amber-500/5 border border-amber-500/10 text-amber-400/80' : 'bg-amber-50 border border-amber-100 text-amber-800/80'
        }`}>
          <span className="font-bold">Notice:</span>
          <span>No GPS lock. Displaying campus/lab fallback coordinates ({STATIC_LAT.toFixed(4)}°, {STATIC_LNG.toFixed(4)}°).</span>
        </div>
      )}
    </motion.div>
  );
}
