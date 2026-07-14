'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { 
  Sun, 
  Moon, 
  Bell, 
  Menu, 
  X, 
  Flame, 
  LogOut, 
  Volume2, 
  VolumeX, 
  Trash2, 
  CheckCheck,
  AlertTriangle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/firebase/auth';
import { useNotifications } from '@/lib/firebase/notifications';
import { useDevice } from '@/lib/devices/deviceContext';
import Link from 'next/link';

interface TopbarProps {
  role: 'admin' | 'user' | 'guest';
}

export function Topbar({ role }: TopbarProps) {
  const { user, logOut } = useAuth();
  const { selectedDeviceId, selectedDevice, setSelectedDeviceId, devices } = useDevice();
  const { theme, setTheme } = useTheme();
  const { 
    notifications, 
    unreadCount, 
    isMuted, 
    toggleMute, 
    markAllAsRead, 
    clearAll 
  } = useNotifications();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bellDropdownOpen, setBellDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    if (role === 'guest') {
      document.cookie = "user-role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      window.location.href = '/get-started';
    } else {
      logOut();
    }
  };

  return (
    <header className="h-16 border-b border-slate-200/10 bg-slate-950/20 backdrop-blur-xl px-6 flex items-center justify-between sticky top-0 z-30 w-full">
      
      {/* Mobile brand header */}
      <div className="flex items-center gap-2.5 md:hidden">
        <div className="bg-gradient-to-tr from-orange-500 to-red-600 p-1.5 rounded-lg text-slate-955">
          <Flame size={16} className="animate-pulse" />
        </div>
        <span className="font-extrabold text-xs tracking-wider text-white">IGNIS-GUARD</span>
      </div>

      {/* Desktop Device Switcher */}
      {role !== 'guest' && (
        <div className="hidden md:flex items-center gap-3">
          <select
            value={selectedDeviceId}
            onChange={(e) => setSelectedDeviceId(e.target.value)}
            className="bg-slate-955 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-bold max-w-xs cursor-pointer"
          >
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} {d.isReal ? ' (Live Node)' : ' (Demo)'}
              </option>
            ))}
          </select>
          <span className={`text-[9px] px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider ${
            selectedDevice.isReal 
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 animate-pulse' 
              : 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
          }`}>
            {selectedDevice.isReal ? '🟢 Live Sensor' : '🟡 Demo Data'}
          </span>
        </div>
      )}

      {/* Action Controls */}
      <div className="flex items-center gap-4 relative">
        
        {/* Sirens Mute Toggle */}
        <button
          onClick={toggleMute}
          className={`p-2 rounded-xl border border-transparent transition cursor-pointer ${
            isMuted 
              ? 'text-red-500 hover:bg-red-500/5' 
              : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
          }`}
          title={isMuted ? "Siren Alarms Muted" : "Siren Alarms Active"}
        >
          {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        {/* Persisted Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-white/5 transition border border-transparent hover:border-slate-800 cursor-pointer"
          title="Toggle Light/Dark Theme"
        >
          {!mounted ? (
            <div className="h-[15px] w-[15px]" />
          ) : theme === 'dark' ? (
            <Sun size={15} />
          ) : (
            <Moon size={15} />
          )}
        </button>

        {/* Notification Bell with Badge */}
        <button
          onClick={() => setBellDropdownOpen(!bellDropdownOpen)}
          className={`p-2 rounded-xl hover:bg-white/5 transition border border-transparent hover:border-slate-800 relative cursor-pointer ${
            bellDropdownOpen ? 'text-orange-500 bg-white/5' : 'text-slate-400 hover:text-slate-100'
          }`}
          title="Alert Notifications"
        >
          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.span
                key={unreadCount}
                initial={{ scale: 0.4, y: 0 }}
                animate={{ 
                  scale: 1, 
                  y: [0, -6, 0] 
                }}
                exit={{ scale: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="absolute top-1 right-1 h-3.5 w-3.5 rounded-full bg-red-500 flex items-center justify-center text-[7px] text-white font-extrabold border border-slate-950"
              >
                {unreadCount}
              </motion.span>
            )}
          </AnimatePresence>
          <Bell size={15} />
        </button>

        {/* Bell Dropdown logs */}
        {bellDropdownOpen && (
          <div 
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 top-12 w-80 glass-panel p-4 rounded-2xl border-slate-800/80 shadow-2xl z-40 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
              <span className="font-extrabold text-white uppercase tracking-wider text-[10px]">Alarms Feed ({unreadCount})</span>
              <div className="flex gap-2 items-center">
                <button
                  onClick={markAllAsRead}
                  className="text-[9px] font-bold text-orange-400 hover:text-orange-300 flex items-center gap-0.5 cursor-pointer"
                  title="Read All"
                >
                  <CheckCheck size={10} />
                  <span>Read All</span>
                </button>
                <button
                  onClick={clearAll}
                  className="text-[9px] font-bold text-red-400 hover:text-red-300 flex items-center gap-0.5 cursor-pointer"
                  title="Clear All"
                >
                  <Trash2 size={10} />
                  <span>Clear</span>
                </button>
                <button
                  onClick={() => setBellDropdownOpen(false)}
                  className="text-[9px] font-bold text-slate-400 hover:text-slate-200 flex items-center gap-0.5 cursor-pointer pl-1.5 border-l border-slate-800/60"
                  title="Close Feed"
                >
                  <X size={10} />
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-1">
              {notifications.length === 0 ? (
                <p className="text-[10px] text-slate-500 font-mono text-center py-6">NO INCOMING INCIDENTS</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-2.5 border rounded-xl space-y-1 transition ${
                      n.unread ? 'bg-orange-500/5 border-orange-500/20' : 'bg-white/5 border-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-bold text-[9px] ${
                        n.type === 'critical' ? 'text-red-500' :
                        n.type === 'warning' ? 'text-orange-500' :
                        'text-emerald-500'
                      }`}>
                        {n.title}
                      </span>
                      <span className="text-[8px] font-mono text-slate-500">
                        {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-330 leading-relaxed font-medium">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* User Card */}
        <div className="hidden sm:flex items-center gap-2 border-l border-slate-800/60 pl-4">
          <div className="h-7 w-7 rounded-lg bg-orange-500/10 border border-orange-500/25 flex items-center justify-center text-xs font-bold text-orange-500 font-mono">
            {role === 'guest' ? 'G' : (user?.email?.charAt(0).toUpperCase() || 'U')}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-bold text-slate-200 truncate max-w-[120px]">{role === 'guest' ? 'Guest User' : (user?.email || 'station.user')}</span>
            <span className="text-[8px] font-semibold text-slate-500 uppercase tracking-widest">{role === 'guest' ? 'Read-Only Mode' : 'Active'}</span>
          </div>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-white/5 transition border border-transparent hover:border-slate-800 md:hidden cursor-pointer"
        >
          {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="absolute top-16 left-0 right-0 glass-panel border-t-0 p-5 flex flex-col gap-4 md:hidden z-30">
          
          {/* User info */}
          <div className="flex items-center gap-3 pb-3 border-b border-slate-800/60">
            <div className="h-8 w-8 rounded-lg bg-orange-500/10 border border-orange-500/25 flex items-center justify-center font-bold text-orange-500 font-mono">
              {role === 'guest' ? 'G' : (user?.email?.charAt(0).toUpperCase() || 'U')}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-white">{role === 'guest' ? 'Guest User' : user?.email}</span>
              <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">{role} Role</span>
            </div>
          </div>

          {/* Mobile Node Switcher */}
          {role !== 'guest' && (
            <div className="flex flex-col gap-1.5 pb-3 border-b border-slate-800/60">
              <span className="text-[8px] uppercase tracking-widest text-slate-550 font-bold">Selected Telemetry Node</span>
              <select
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-orange-500 font-bold cursor-pointer"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} {d.isReal ? ' (Live)' : ' (Demo)'}
                  </option>
                ))}
              </select>
            </div>
          )}

          <nav className="flex flex-col gap-2">
            {role === 'admin' ? (
              <>
                <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Dashboard</Link>
                <Link href="/admin/reports" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Incident Reports</Link>
                <Link href="/admin/alerts" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Dispatches</Link>
                <Link href="/admin/telemetry" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">IOT Sensors</Link>
                <Link href="/admin/contacts" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Contacts</Link>
                <Link href="/admin/settings" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Settings</Link>
              </>
            ) : role === 'user' ? (
              <>
                <Link href="/user" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Outbreaks Map</Link>
                <Link href="/user/history" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Past Fires</Link>
                <Link href="/user/contacts" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">SOS Directory</Link>
                <Link href="/user/safety" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Safety Guide</Link>
                <Link href="/user/services" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Fire Services</Link>
              </>
            ) : (
              <>
                <Link href="/guest" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Outbreaks Map</Link>
                <Link href="/guest/history" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Past Fires</Link>
                <Link href="/guest/safety" onClick={() => setMobileMenuOpen(false)} className="text-xs font-bold text-slate-300 hover:text-white p-2">Safety Guide</Link>
              </>
            )}
          </nav>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              handleLogout();
            }}
            className="w-full mt-2 py-2 border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-400 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut size={14} />
            <span>{role === 'guest' ? 'Exit Guest Mode' : 'Exit Station Console'}</span>
          </button>
        </div>
      )}
    </header>
  );
}

