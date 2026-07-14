'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Flame, 
  ShieldAlert, 
  Activity, 
  Settings, 
  LogOut, 
  PhoneCall, 
  LayoutDashboard, 
  HelpCircle, 
  FileText, 
  BookOpen, 
  HeartPulse, 
  AlertTriangle,
  Camera
} from 'lucide-react';
import { useNotifications } from '@/lib/firebase/notifications';
import { useAuth } from '@/lib/firebase/auth';

interface SidebarProps {
  role: 'admin' | 'user' | 'guest';
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const { addNotification } = useNotifications();
  const { logOut } = useAuth();

  const handleLogout = () => {
    if (role === 'guest') {
      document.cookie = "user-role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      window.location.href = '/get-started';
    } else {
      logOut();
    }
  };

  const [triggeringSms, setTriggeringSms] = useState(false);

  const triggerEmergencyAlarm = async () => {
    if (triggeringSms) return;
    setTriggeringSms(true);
    addNotification(
      'CRITICAL ALARM',
      'MANUAL TRIGGER: Panic button pressed. Zonal security siren activated.',
      'critical'
    );

    try {
      const response = await fetch('/api/alerts/sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: 'all',
          location: 'HQ Command Center (Manual Panic Button Trigger)',
          temperature: 45.0,
          gasLevel: 450,
          severityText: 'Critical (Manual Trigger)',
          fireType: 'Manual Panic Alarm Triggered',
          alarmDuration: '0s (Immediate manual activation)'
        })
      });
      const data = await response.json();
      if (response.ok) {
        alert(`CRITICAL ALARM TRIGGERED! Twilio SMS dispatch successfully sent to emergency numbers (Mode: ${data.mode}).`);
      } else {
        alert(`CRITICAL ALARM TRIGGERED! Siren active, but Twilio SMS failed: ${data.message}`);
      }
    } catch (error: any) {
      console.error(error);
      alert(`CRITICAL ALARM TRIGGERED! Siren active, but Twilio API error: ${error.message}`);
    } finally {
      setTriggeringSms(false);
    }
  };

  const adminLinks = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Incident Reports', href: '/admin/reports', icon: FileText },
    { name: 'Dispatches', href: '/admin/alerts', icon: ShieldAlert },
    { name: 'IOT Sensors', href: '/admin/telemetry', icon: Activity },
    { name: 'Contacts', href: '/admin/contacts', icon: PhoneCall },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  const userLinks = [
    { name: 'Outbreaks Map', href: '/user', icon: LayoutDashboard },
    { name: 'Incident Reports', href: '/user/reports', icon: FileText },
    { name: 'Past Fires', href: '/user/history', icon: BookOpen },
    { name: 'SOS Directory', href: '/user/contacts', icon: HeartPulse },
    { name: 'Safety Guide', href: '/user/safety', icon: HelpCircle },
    { name: 'Fire Services', href: '/user/services', icon: PhoneCall },
  ];

  const guestLinks = [
    { name: 'Outbreaks Map', href: '/guest', icon: LayoutDashboard },
    { name: 'Past Fires', href: '/guest/history', icon: BookOpen },
    { name: 'Safety Guide', href: '/guest/safety', icon: HelpCircle },
  ];

  const links = role === 'admin' ? adminLinks : role === 'user' ? userLinks : guestLinks;

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-900 bg-background h-screen sticky top-0 flex flex-col justify-between hidden md:flex shrink-0 z-20 font-sans transition-colors duration-300">
      
      {/* Top Section */}
      <div className="p-5 flex flex-col gap-6">
        
        {/* Brand Area */}
        <div className="flex flex-col items-center text-center p-3.5 rounded-2xl bg-[var(--sidebar-card-bg)] border border-[var(--sidebar-card-border)] shadow-lg relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-tr from-[#ff6b00]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="p-2.5 bg-[var(--sidebar-icon-bg)] border border-[var(--sidebar-icon-border)] rounded-xl text-[#ff6b00] mb-2 shadow-[0_0_15px_rgba(255,107,0,0.1)] group-hover:shadow-[0_0_20px_rgba(255,107,0,0.2)] transition-shadow">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-aperture animate-spin-slow">
              <circle cx="12" cy="12" r="10"/>
              <path d="m14.31 8 5.74 9.94"/>
              <path d="M9.69 8h11.48"/>
              <path d="m7.38 12 5.74-9.94"/>
              <path d="M9.69 16 3.95 6.06"/>
              <path d="M14.31 16H2.83"/>
              <path d="m16.62 12-5.74 9.94"/>
            </svg>
          </div>
          <span className="font-black text-sm tracking-widest text-foreground uppercase">
            HQ Command
          </span>
          <span className="text-[9px] uppercase tracking-wider text-status-safe font-extrabold mt-0.5 animate-pulse">
            Zone A-1 Security
          </span>
        </div>
 
        {/* Links Navigation */}
        <nav className="flex flex-col gap-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  "flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 border-r-2 border-transparent",
                  isActive
                    ? "bg-brand-accent/15 text-brand-accent border-r-2 border-brand-accent shadow-[inset_0_0_12px_rgba(255,107,0,0.03)]"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#0c101d]/40"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon size={15} className={isActive ? "text-brand-accent" : "text-slate-500 dark:text-slate-400"} />
                  <span>{link.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>
 
      {/* Footer Controls */}
      <div className="p-5 space-y-4">
        
        {/* Soft Orange TRIGGER ALARM panic button */}
        {role !== 'guest' && (
          <button
            onClick={triggerEmergencyAlarm}
            disabled={triggeringSms}
            className="w-full py-3 bg-brand-accent hover:bg-brand-accent/90 text-white dark:text-black font-black text-xs rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer shadow-[0_0_20px_rgba(255,107,0,0.15)] uppercase tracking-wider border border-brand-accent/30 hover:shadow-[0_0_25px_rgba(255,107,0,0.3)] duration-300 disabled:opacity-50"
          >
            <AlertTriangle size={14} className={triggeringSms ? "animate-spin" : "animate-pulse"} />
            <span>{triggeringSms ? 'Transmitting SMS...' : 'Trigger Alarm'}</span>
          </button>
        )}
 
        {/* Footer Support/Logout */}
        <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-900 pt-3">
          <Link
            href={`/${role}/safety`}
            className="flex items-center gap-3 px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition"
          >
            <HelpCircle size={15} />
            <span>Support</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-brand-accent transition cursor-pointer text-left"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>

      </div>
    </aside>
  );
}
