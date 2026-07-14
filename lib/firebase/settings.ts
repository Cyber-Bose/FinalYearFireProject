'use client';

import { useState, useEffect } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { firestore } from './config';
import { SeverityConfig, defaultSeverityConfig } from '../utils/severity';

export interface GlobalSettings extends SeverityConfig {
  soundEnabled: boolean;
  refreshRate: number; // Refresh rate in seconds
}

export const defaultGlobalSettings: GlobalSettings = {
  ...defaultSeverityConfig,
  soundEnabled: true,
  refreshRate: 5,
};

/**
 * Hook to listen to global fire alarm thresholds stored in Firestore.
 */
export function useGlobalSettings() {
  const [settings, setSettings] = useState<GlobalSettings>(defaultGlobalSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const docRef = doc(firestore, 'settings', 'global');
    let isMounted = true;

    // Set a safety timeout of 1.5 seconds. If Firebase doesn't respond by then,
    // load the default local data so the UI doesn't hang.
    const timer = setTimeout(() => {
      if (isMounted && loading) {
        console.warn("Firestore settings subscription timed out, using default settings.");
        setSettings(defaultGlobalSettings);
        setLoading(false);
      }
    }, 1500);

    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      clearTimeout(timer);
      if (!isMounted) return;

      try {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setSettings({
            tempWarningThreshold: Number(data.tempWarningThreshold ?? defaultGlobalSettings.tempWarningThreshold),
            tempCriticalThreshold: Number(data.tempCriticalThreshold ?? defaultGlobalSettings.tempCriticalThreshold),
            gasWarningThreshold: Number(data.gasWarningThreshold ?? defaultGlobalSettings.gasWarningThreshold),
            gasCriticalThreshold: Number(data.gasCriticalThreshold ?? defaultGlobalSettings.gasCriticalThreshold),
            soundEnabled: Boolean(data.soundEnabled ?? defaultGlobalSettings.soundEnabled),
            refreshRate: Number(data.refreshRate ?? defaultGlobalSettings.refreshRate),
          });
        } else {
          setSettings(defaultGlobalSettings);
          setDoc(docRef, defaultGlobalSettings).catch(err =>
            console.warn('Failed to seed default settings in background:', err)
          );
        }
      } catch (err) {
        console.error('Failed to read global thresholds settings from Firestore:', err);
        setSettings(defaultGlobalSettings);
      }
      setLoading(false);
    }, (error) => {
      console.error("Firestore settings onSnapshot error:", error);
      clearTimeout(timer);
      if (isMounted) {
        setSettings(defaultGlobalSettings);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  return { settings, loading };
}
export default useGlobalSettings;
