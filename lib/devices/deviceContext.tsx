'use client';

import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { Device, devicesRegistry } from './registry';
import { useAuth } from '@/lib/firebase/auth';
import { collection, onSnapshot, query, where, doc, setDoc } from 'firebase/firestore';
import { firestore } from '@/lib/firebase/config';

interface DeviceContextType {
  selectedDeviceId: string;
  selectedDevice: Device;
  setSelectedDeviceId: (id: string) => void;
  devices: Device[];
  loading: boolean;
}

const DeviceContext = createContext<DeviceContextType | undefined>(undefined);

export function DeviceProvider({ children }: { children: React.ReactNode }) {
  const { user, role } = useAuth();
  const [dbDevices, setDbDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  useEffect(() => {
    if (!user) {
      // Guest or loading state fallback
      const guestsDevices = devicesRegistry.filter(d => d.isReal);
      setDbDevices(guestsDevices);
      setLoading(false);
      return;
    }

    setLoading(true);
    const devicesColRef = collection(firestore, 'devices');
    let q = query(devicesColRef);
    
    if (role !== 'admin') {
      // Regular user sees only their assigned devices
      q = query(devicesColRef, where('userId', '==', user.uid));
    }

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty && role === 'admin') {
        // Seed default devices if Firestore is completely empty
        try {
          const promises = devicesRegistry.map(d => {
            // Assign the first couple of devices to the current admin, and others to a mock user
            const ownerId = (d.id === 'device-001' || d.id === 'device-002') ? user.uid : 'mock-user-id';
            return setDoc(doc(firestore, 'devices', d.id), {
              ...d,
              userId: ownerId,
              enabled: true,
              thresholdValue: d.id === 'device-001' ? 45 : 50,
              alertLimit: 60,
              calibrationValue: 0,
            });
          });
          await Promise.all(promises);
        } catch (err) {
          console.error("Failed to seed default devices in Firestore:", err);
        }
      } else {
        const list = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Device[];
        setDbDevices(list);
        setLoading(false);
      }
    }, (error) => {
      console.error("Firestore devices subscription failed, falling back to static registry:", error);
      const fallback = role === 'admin' ? devicesRegistry : devicesRegistry.filter(d => d.isReal);
      setDbDevices(fallback);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, role]);

  // Use dynamic list if loaded, otherwise fall back to static list
  const devices = useMemo(() => {
    if (dbDevices.length > 0) return dbDevices;
    // Default fallback
    return role === 'admin' ? devicesRegistry : devicesRegistry.filter(d => d.isReal);
  }, [dbDevices, role]);

  // Pick the selected device (defaulting to the first available if not set or invalid)
  const selectedDevice = useMemo(() => {
    return devices.find(d => d.id === selectedDeviceId) || devices[0] || devicesRegistry[0];
  }, [devices, selectedDeviceId]);

  // Sync state if selectedDeviceId becomes empty or invalid
  useEffect(() => {
    if (selectedDevice && selectedDevice.id !== selectedDeviceId) {
      setSelectedDeviceId(selectedDevice.id);
    }
  }, [selectedDevice, selectedDeviceId]);

  return (
    <DeviceContext.Provider value={{ 
      selectedDeviceId: selectedDevice.id, 
      selectedDevice, 
      setSelectedDeviceId, 
      devices,
      loading
    }}>
      {children}
    </DeviceContext.Provider>
  );
}

export function useDevice() {
  const context = useContext(DeviceContext);
  if (!context) {
    throw new Error('useDevice must be used within a DeviceProvider');
  }
  return context;
}
