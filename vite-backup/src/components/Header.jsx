import React, { useState, useEffect } from 'react';
import { ShieldAlert, Radio, Clock, Sun, Moon, Wifi, WifiOff, LogOut } from 'lucide-react';

export default function Header({ isDarkMode, setIsDarkMode, isFirebaseConnected, lastTimestamp, isSimulating, user, onLogout }) {
  const [time, setTime] = useState(new Date());
  const [deviceOnline, setDeviceOnline] = useState(false);
  const [lastCheck, setLastCheck] = useState({ timestamp: null, receivedAt: null });

  // Update system clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Monitor device uptime (online/offline watchdog)
  useEffect(() => {
    if (!lastTimestamp) {
      setDeviceOnline(false);
      return;
    }

    const now = Date.now();
    
    // Check if the timestamp looks like a Unix Epoch (seconds) vs boot time (small numbers)
    const isEpoch = lastTimestamp > 1000000000;
    
    if (isEpoch) {
      // In seconds
      const deltaSeconds = Math.abs((now / 1000) - lastTimestamp);
      // Allow up to 35 seconds of tolerance for network lag
      setDeviceOnline(deltaSeconds < 35);
    } else {
      // It's relative seconds since boot (e.g., 347)
      // We check if the timestamp changes. If it is the same value for > 30 seconds, it's offline.
      const prevCheck = lastCheck;
      if (prevCheck.timestamp !== lastTimestamp) {
        // Timestamp changed, meaning a live tick was received
        setLastCheck({ timestamp: lastTimestamp, receivedAt: now });
        setDeviceOnline(true);
      } else {
        // Timestamp is unchanged. Check how long it has been since we saw this change
        if (prevCheck.receivedAt && (now - prevCheck.receivedAt > 30000)) {
          setDeviceOnline(false);
        }
      }
    }
  }, [lastTimestamp, lastCheck.timestamp]);

  return (
    <header className={`w-full sticky top-0 z-50 transition-colors duration-300 ${isDarkMode ? 'glass-header text-white' : 'glass-header-light text-gray-800'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Title and Brand */}
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-tr from-orange-500 to-red-600 p-2 rounded-lg text-white shadow-md animate-pulse">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-orange-500 via-red-500 to-amber-500 bg-clip-text text-transparent sm:text-xl">
              IGNIS-GUARD
            </h1>
            <p className="text-[10px] sm:text-xs opacity-60 font-medium tracking-wide">
              EMERGENCY RESPONDER COMMAND CENTER
            </p>
          </div>
        </div>

        {/* Info & Settings Panel */}
        <div className="flex items-center space-x-3 sm:space-x-6">
          
          {/* Live System Clock */}
          <div className="hidden md:flex items-center space-x-2 text-xs opacity-80 border-r border-gray-500/20 pr-4">
            <Clock size={14} className="text-orange-500" />
            <span className="font-mono">
              {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>

          {/* Database Connectivity Status */}
          <div className="flex items-center space-x-1 sm:space-x-2 text-xs">
            {isFirebaseConnected ? (
              <span className="flex items-center text-emerald-500 font-medium">
                <Wifi size={14} className="mr-1 animate-pulse" />
                <span className="hidden sm:inline">DB Connected</span>
              </span>
            ) : (
              <span className="flex items-center text-red-500 font-medium">
                <WifiOff size={14} className="mr-1" />
                <span className="hidden sm:inline">DB Offline</span>
              </span>
            )}
            <span className={`h-2 w-2 rounded-full ${isFirebaseConnected ? 'bg-emerald-500 animate-ping' : 'bg-red-500'}`} />
          </div>

          {/* Hardware Device Link Status */}
          <div className="flex items-center space-x-1 sm:space-x-2 text-xs border-l border-gray-500/20 pl-3 sm:pl-4">
            <Radio size={14} className={deviceOnline ? 'text-cyan-400 animate-pulse' : 'text-gray-400'} />
            <span className="font-medium">
              {isSimulating ? (
                <span className="text-purple-400 font-semibold bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                  SIMULATION
                </span>
              ) : deviceOnline ? (
                <span className="text-cyan-400">Device Live</span>
              ) : (
                <span className="text-gray-400">Device Offline</span>
              )}
            </span>
            <span className={`h-2 w-2 rounded-full ${isSimulating ? 'bg-purple-500 animate-pulse' : deviceOnline ? 'bg-cyan-400 animate-ping' : 'bg-gray-400'}`} />
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-2 rounded-full transition-all duration-300 border ${
              isDarkMode 
                ? 'bg-gray-800/80 border-gray-700/50 hover:bg-gray-700 text-yellow-400' 
                : 'bg-white border-gray-200 hover:bg-gray-100 text-slate-800 shadow-sm'
            }`}
            title="Toggle Light/Dark Theme"
          >
            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* User profile & Logout */}
          {user && (
            <div className="flex items-center space-x-2.5 border-l border-gray-500/20 pl-3 sm:pl-4">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-[10px] text-slate-400 font-semibold truncate max-w-[120px]">
                  {user.email}
                </span>
                <span className={`text-[9px] font-bold uppercase tracking-wider ${
                  user.role === 'admin' ? 'text-red-400 animate-pulse' : 'text-cyan-400 animate-pulse'
                }`}>
                  {user.role === 'admin' ? 'Admin Portal' : 'Normal User'}
                </span>
              </div>
              <button
                onClick={onLogout}
                className={`p-2 rounded-full border transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-red-500/10 border-red-500/20 hover:bg-red-500/20 text-red-400' 
                    : 'bg-red-50 border-red-200 hover:bg-red-100 text-red-650 shadow-sm'
                }`}
                title="Logout Emergency Command"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}

        </div>
      </div>
    </header>
  );
}
