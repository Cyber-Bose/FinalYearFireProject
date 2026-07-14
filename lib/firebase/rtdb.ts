'use client';

import { useEffect, useState, useRef } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from './config';
import { useDevice } from '@/lib/devices/deviceContext';
import { Device } from '@/lib/devices/registry';

export interface LiveTelemetry {
  temperature: number;
  humidity: number;
  gas: number;
  flame: boolean;
  fireStatus: boolean;
  latitude: number;
  longitude: number;
  googleMapsLink: string;
  openStreetMapLink: string;
  gpsFix: boolean;
  satellites: number;
  timestamp: number;
  clientTimestamp?: number; // local client receipt time
}

export interface HistoryTelemetry extends LiveTelemetry {
  id: string;
}

// Deterministic simulation generator
export function getSimulatedLiveData(device: Device, tickCount: number): LiveTelemetry {
  const seed = device.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const tempOffset = Math.sin(tickCount * 0.15 + seed) * 1.2;
  const humidityOffset = Math.cos(tickCount * 0.1 + seed) * 4.5;
  const gasOffset = Math.sin(tickCount * 0.08 + seed) * 15;

  const temperature = 28.5 + tempOffset;
  const humidity = 55.0 + humidityOffset;
  const gas = 280 + gasOffset;
  
  // Occasional simulated fire outbreak for testing UI changes (e.g. tickCount modulo 120 is between 110 and 120)
  const flame = (tickCount % 120 > 110);
  const fireStatus = flame || (gas > 350);

  return {
    temperature: parseFloat(temperature.toFixed(1)),
    humidity: parseFloat(humidity.toFixed(1)),
    gas: Math.round(gas),
    flame,
    fireStatus,
    latitude: device.latitude,
    longitude: device.longitude,
    googleMapsLink: `https://www.google.com/maps/search/?api=1&query=${device.latitude},${device.longitude}`,
    openStreetMapLink: `https://www.openstreetmap.org/?mlat=${device.latitude}&mlon=${device.longitude}#map=16/${device.latitude}/${device.longitude}`,
    gpsFix: true,
    satellites: 9,
    timestamp: Math.floor(Date.now() / 1000)
  };
}

export function getSimulatedHistory(device: Device, count: number = 24): HistoryTelemetry[] {
  const seed = device.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const now = Math.floor(Date.now() / 1000);
  const interval = 300; // 5-minute ticks in history

  return Array.from({ length: count }).map((_, index) => {
    const tick = index;
    const tempOffset = Math.sin(tick * 0.15 + seed) * 1.2;
    const humidityOffset = Math.cos(tick * 0.1 + seed) * 4.5;
    const gasOffset = Math.sin(tick * 0.08 + seed) * 15;

    const temperature = 28.5 + tempOffset;
    const humidity = 55.0 + humidityOffset;
    const gas = 280 + gasOffset;
    const flame = (index === 18 || index === 19); // Simulate historical fire event
    const fireStatus = flame || (gas > 350);
    const timestamp = now - (count - index) * interval;

    return {
      id: `history-${device.id}-${index}`,
      temperature: parseFloat(temperature.toFixed(1)),
      humidity: parseFloat(humidity.toFixed(1)),
      gas: Math.round(gas),
      flame,
      fireStatus,
      latitude: device.latitude,
      longitude: device.longitude,
      googleMapsLink: `https://www.google.com/maps/search/?api=1&query=${device.latitude},${device.longitude}`,
      openStreetMapLink: `https://www.openstreetmap.org/?mlat=${device.latitude}&mlon=${device.longitude}#map=16/${device.latitude}/${device.longitude}`,
      gpsFix: true,
      satellites: 9,
      timestamp
    };
  });
}

export function useLiveData() {
  const { selectedDevice } = useDevice();
  const [data, setData] = useState<LiveTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const tickRef = useRef(0);

  useEffect(() => {
    if (!selectedDevice.isReal) {
      // Simulate real-time drift for demo devices
      setLoading(false);
      setError(null);
      
      const updateData = () => {
        setData({
          ...getSimulatedLiveData(selectedDevice, tickRef.current),
          clientTimestamp: Date.now()
        });
        tickRef.current += 1;
      };

      updateData();
      const interval = setInterval(updateData, 4000); // update every 4s
      return () => clearInterval(interval);
    }

    // Real Firebase RTDB fetch
    setLoading(true);
    const liveRef = ref(db, selectedDevice.firebasePath || 'FireDetection/Live');
    const unsubscribe = onValue(liveRef, (snapshot) => {
      try {
        const val = snapshot.val();
        if (val) {
          setData({
            temperature: Number(val.temperature ?? 0),
            humidity: Number(val.humidity ?? 0),
            gas: Number(val.gas ?? 0),
            flame: Boolean(val.flame ?? false),
            fireStatus: Boolean(val.fireStatus ?? val.fire ?? false),
            latitude: Number(val.latitude ?? 0),
            longitude: Number(val.longitude ?? 0),
            googleMapsLink: val.googleMapsLink ?? val.googleMaps ?? 'Not Available',
            openStreetMapLink: val.openStreetMapLink ?? val.openStreetMap ?? (val.latitude && val.longitude ? `https://www.openstreetmap.org/?mlat=${val.latitude}&mlon=${val.longitude}#map=16/${val.latitude}/${val.longitude}` : 'Not Available'),
            gpsFix: Boolean(val.gpsFix ?? false),
            satellites: Number(val.satellites ?? 0),
            timestamp: Number(val.timestamp ?? 0),
            clientTimestamp: Date.now()
          });
        } else {
          setData(null);
        }
        setLoading(false);
      } catch (err) {
        setError(err as Error);
        setLoading(false);
      }
    }, (err) => {
      setError(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [selectedDevice]);

  return { data, loading, error };
}

export function useHistory() {
  const { selectedDevice } = useDevice();
  const [history, setHistory] = useState<HistoryTelemetry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!selectedDevice.isReal) {
      setHistory(getSimulatedHistory(selectedDevice));
      setLoading(false);
      setError(null);
      return;
    }

    // Real Firebase RTDB History fetch
    setLoading(true);
    const historyRef = ref(db, 'FireDetection/History');
    const unsubscribe = onValue(historyRef, (snapshot) => {
      try {
        const val = snapshot.val();
        if (val) {
          const parsed = Object.keys(val).map((key) => ({
            id: key,
            temperature: Number(val[key].temperature ?? 0),
            humidity: Number(val[key].humidity ?? 0),
            gas: Number(val[key].gas ?? 0),
            flame: Boolean(val[key].flame ?? false),
            fireStatus: Boolean(val[key].fireStatus ?? val[key].fire ?? false),
            latitude: Number(val[key].latitude ?? 0),
            longitude: Number(val[key].longitude ?? 0),
            googleMapsLink: val[key].googleMapsLink ?? val[key].googleMaps ?? 'Not Available',
            openStreetMapLink: val[key].openStreetMapLink ?? val[key].openStreetMap ?? (val[key].latitude && val[key].longitude ? `https://www.openstreetmap.org/?mlat=${val[key].latitude}&mlon=${val[key].longitude}#map=16/${val[key].latitude}/${val[key].longitude}` : 'Not Available'),
            gpsFix: Boolean(val[key].gpsFix ?? false),
            satellites: Number(val[key].satellites ?? 0),
            timestamp: Number(val[key].timestamp ?? 0),
          }));
          parsed.sort((a, b) => a.timestamp - b.timestamp);
          setHistory(parsed);
        } else {
          setHistory([]);
        }
        setLoading(false);
      } catch (err) {
        setError(err as Error);
        setLoading(false);
      }
    }, (err) => {
      setError(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [selectedDevice]);

  return { history, loading, error };
}
