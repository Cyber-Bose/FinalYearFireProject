'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useLiveData } from './rtdb';
import { useDevice } from '@/lib/devices/deviceContext';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  unread: boolean;
  type: 'safe' | 'warning' | 'critical';
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  isMuted: boolean;
  toggleMute: () => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  addNotification: (title: string, message: string, type?: 'safe' | 'warning' | 'critical') => void;
}

const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  unreadCount: 0,
  isMuted: false,
  toggleMute: () => {},
  markAllAsRead: () => {},
  clearAll: () => {},
  addNotification: () => {}
});

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { data: liveData } = useLiveData();
  const { selectedDevice } = useDevice();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  
  const prevFireStatusRef = useRef<boolean>(false);
  const prevTempRef = useRef<number>(0);
  const alarmStartedAtRef = useRef<number | null>(null);

  const unreadCount = notifications.filter(n => n.unread).length;

  // Synthesize warning sirens using Web Audio API (zero file dependencies)
  const playSiren = () => {
    if (isMuted) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      
      const audioCtx = new AudioContextClass();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sawtooth';
      // Emergency warning sweep frequency range
      oscillator.frequency.setValueAtTime(950, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(480, audioCtx.currentTime + 0.45);

      gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      console.warn('Audio warning sweep blocked by browser autoplays policy:', e);
    }
  };

  const addNotification = (title: string, message: string, type: 'safe' | 'warning' | 'critical' = 'warning') => {
    const newNotif: AppNotification = {
      id: `notif_${Date.now()}`,
      title,
      message,
      timestamp: Date.now(),
      unread: true,
      type
    };
    setNotifications(prev => [newNotif, ...prev]);
    if (type === 'critical') {
      playSiren();
    }
  };

  useEffect(() => {
    if (!liveData) return;

    const isStale = liveData.clientTimestamp ? (Date.now() - liveData.clientTimestamp) > 30000 : false;
    const currentFire = isStale ? false : Boolean(liveData.fireStatus || liveData.flame);
    const prevFire = prevFireStatusRef.current;

    // 1. Detect Fire state transition (False -> True)
    if (currentFire && !prevFire) {
      alarmStartedAtRef.current = Date.now();
      
      const newNotif: AppNotification = {
        id: `notif_${Date.now()}`,
        title: '🔥 FIRE OUTBREAK DETECTED',
        message: `Emergency trigger at coordinates ${liveData.latitude.toFixed(5)}, ${liveData.longitude.toFixed(5)}. Evacuation recommended.`,
        timestamp: Date.now(),
        unread: true,
        type: 'critical'
      };
      setNotifications(prev => [newNotif, ...prev]);
      playSiren();

      // Format location detail
      const locationDetail = selectedDevice 
        ? `${selectedDevice.name} [Building: ${selectedDevice.building}, Floor: ${selectedDevice.floor}, Room: ${selectedDevice.room}] (Lat: ${liveData.latitude.toFixed(5)}, Lng: ${liveData.longitude.toFixed(5)})`
        : `Latitude: ${liveData.latitude.toFixed(5)}, Longitude: ${liveData.longitude.toFixed(5)}`;

      // Format fire type
      const fireType = liveData.flame 
        ? "Active Flame Outbreak" 
        : liveData.temperature > 50 
          ? "High Temperature Thermal Outbreak" 
          : "Hazardous Smoke/Gas Accumulation";

      // Since it just triggered, duration is 0 seconds
      const alarmDuration = "0s (Initial Outbreak Trigger)";

      // Trigger Twilio API alert dispatch
      fetch('/api/alerts/sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: selectedDevice?.id || 'all',
          location: locationDetail,
          temperature: liveData.temperature,
          gasLevel: liveData.gas,
          severityText: 'Critical',
          fireType: fireType,
          alarmDuration: alarmDuration
        })
      })
      .then(res => res.json())
      .then(data => console.log("Twilio dispatch status:", data))
      .catch(err => console.error("Twilio request failed:", err));
    } 
    // 2. Detect Fire state transition (True -> False)
    else if (!currentFire && prevFire) {
      alarmStartedAtRef.current = null;
      
      const newNotif: AppNotification = {
        id: `notif_${Date.now()}`,
        title: '✅ EMERGENCY ALL CLEAR',
        message: 'All sensor nodes report normal baseline. Danger is cleared.',
        timestamp: Date.now(),
        unread: true,
        type: 'safe'
      };
      setNotifications(prev => [newNotif, ...prev]);
    }

    // 3. Monitor Temperature Warnings
    const currentTemp = liveData.temperature;
    if (currentTemp > 45 && prevTempRef.current <= 45) {
      const newNotif: AppNotification = {
        id: `notif_${Date.now()}`,
        title: '⚠️ ELEVATED TEMPERATURE ALERT',
        message: `Sensor temperature exceeded safe limits: ${currentTemp.toFixed(1)}°C.`,
        timestamp: Date.now(),
        unread: true,
        type: 'warning'
      };
      setNotifications(prev => [newNotif, ...prev]);
      playSiren();
    }

    // Update refs
    prevFireStatusRef.current = currentFire;
    prevTempRef.current = currentTemp;
  }, [liveData, isMuted]);

  const toggleMute = () => setIsMuted(prev => !prev);
  
  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const clearAll = () => setNotifications([]);

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      isMuted,
      toggleMute,
      markAllAsRead,
      clearAll,
      addNotification
    }}>

      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
