import React from 'react';
import { Flame, MapPin, Radio, Calendar, ArrowRight, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ActiveOutbreaksList({ liveData, crowdfundedReports, onLocateIncident, isDarkMode }) {
  
  // Combine IoT live data and crowdfunded reports
  const outbreaks = [];

  // Check if live IoT node detects fire
  if (liveData && (liveData.fire || liveData.flame)) {
    outbreaks.push({
      id: 'iot_device',
      source: 'IoT Sensor Node',
      isIot: true,
      latitude: liveData.latitude || 22.5726,
      longitude: liveData.longitude || 88.3639,
      severity: liveData.temperature > 50 ? 'High' : 'Medium',
      description: `IoT hardware triggered alerts. Sensors register Temp: ${liveData.temperature?.toFixed(1)}°C, Gas: ${liveData.gas} PPM.`,
      timestamp: liveData.timestamp ? (liveData.timestamp > 10000000000 ? liveData.timestamp : liveData.timestamp * 1000) : Date.now(),
      reportedBy: 'IGNIS-GUARD IoT System'
    });
  }

  // Add crowdfunded reports
  crowdfundedReports.forEach((report) => {
    outbreaks.push({
      id: report.id,
      source: 'Crowdfunded Report',
      isIot: false,
      latitude: report.latitude,
      longitude: report.longitude,
      severity: report.severity || 'Medium',
      description: report.description,
      timestamp: report.timestamp,
      reportedBy: report.reportedBy || 'Normal User'
    });
  });

  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'High':
        return 'bg-red-500/15 border-red-500/30 text-red-400';
      case 'Low':
        return 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400';
      default:
        return 'bg-orange-500/15 border-orange-500/30 text-orange-400';
    }
  };

  const formatTime = (ts) => {
    if (!ts) return 'Just now';
    return new Date(ts).toLocaleString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', month: 'short', day: 'numeric' });
  };

  return (
    <div className={`rounded-2xl p-5 border flex flex-col h-full transition-all duration-300 ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
            <Flame size={18} className="text-red-500 animate-pulse" />
            Active Fire Outbreaks ({outbreaks.length})
          </h2>
          <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Real-time merged feed of active emergency spots
          </p>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto max-h-[340px] pr-1 space-y-3.5 custom-scrollbar">
        {outbreaks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
            <div className="h-10 w-10 rounded-full border border-slate-700/30 bg-slate-800/10 flex items-center justify-center mb-3">
              <Flame size={20} className="text-emerald-500" />
            </div>
            <p className="text-xs font-bold text-emerald-400">All Clear - No Active Fires</p>
            <p className="text-[10px] mt-1">No warnings reported from hardware or crowdfund nodes.</p>
          </div>
        ) : (
          outbreaks.map((outbreak) => (
            <motion.div
              key={outbreak.id}
              whileHover={{ x: 2 }}
              className={`p-3.5 border rounded-xl flex flex-col gap-2.5 transition-all duration-200 ${
                isDarkMode 
                  ? 'bg-slate-900/40 border-slate-850 hover:bg-slate-900/60' 
                  : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm'
              }`}
            >
              {/* Card Title/Source & Severity Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className={`h-2 w-2 rounded-full ${outbreak.isIot ? 'bg-cyan-400 animate-ping' : 'bg-orange-500'}`} />
                  <span className="text-xs font-bold tracking-tight">
                    {outbreak.source}
                  </span>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] border font-bold ${getSeverityStyle(outbreak.severity)}`}>
                  {outbreak.severity} Danger
                </span>
              </div>

              {/* Coordinates Row */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400 font-mono font-medium">
                <span className="flex items-center gap-1">
                  <MapPin size={12} className="text-slate-500" />
                  Lat: {outbreak.latitude.toFixed(5)}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={12} className="text-slate-500" />
                  Lng: {outbreak.longitude.toFixed(5)}
                </span>
              </div>

              {/* Description */}
              <p className={`text-xs leading-relaxed font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                {outbreak.description}
              </p>

              {/* Bottom Metadata & Map Locate Action */}
              <div className="flex items-center justify-between border-t border-slate-500/10 pt-2.5 mt-1 text-[10px] text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 font-semibold">
                    <User size={10} />
                    {outbreak.reportedBy}
                  </span>
                  <span className="text-slate-700 font-bold">•</span>
                  <span className="flex items-center gap-1">
                    <Calendar size={10} />
                    {formatTime(outbreak.timestamp)}
                  </span>
                </div>

                <button
                  onClick={() => onLocateIncident([outbreak.latitude, outbreak.longitude])}
                  className="flex items-center gap-1 text-orange-500 hover:text-orange-400 font-bold text-right transition-colors"
                >
                  Locate
                  <ArrowRight size={10} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
