// DEMO DATA — replace with real hardware source later
// This file hosts dashboard-only fields that do not reside in the ESP32 hardware telemetry stream.

import { demoSimulation } from './simulationClock';

export interface DemoMetrics {
  batteryLevel: number;
  smokeDensity: number;
  aqiValue: number;
  roomMetadata: {
    buildingName: string;
    roomNumber: string;
    floor: string;
  };
  totalDevices: number;
  onlineDevices: number;
  offlineDevices: number;
  totalAlerts: number;
  todayAlerts: number;
  resolvedAlerts: number;
  pendingAlerts: number;
  stationDistanceKm: number;
  estimatedResponseTimeMin: number;
  damageRiskPercentage: number;
}

export function getDemoMetrics(fireStatus: boolean, severity: string = 'No Fire'): DemoMetrics {
  const simState = demoSimulation.getState(fireStatus, severity);
  
  const totalDevs = Object.keys(simState.deviceOnlineStates).length;
  const onlineDevs = Object.values(simState.deviceOnlineStates).filter(Boolean).length;
  const offlineDevs = totalDevs - onlineDevs;

  return {
    batteryLevel: simState.batteryLevels['esp32_sec5_01'], 
    smokeDensity: fireStatus ? 82.8 : 10.4, 
    aqiValue: simState.aqiValue,
    roomMetadata: {
      buildingName: 'Salt Lake Sector V Tech Hub',
      roomNumber: 'Server Room 401-B',
      floor: '4th Floor',
    },
    totalDevices: totalDevs,
    onlineDevices: onlineDevs,
    offlineDevices: offlineDevs,
    totalAlerts: 48,
    todayAlerts: fireStatus ? 3 : 2,
    resolvedAlerts: 46,
    pendingAlerts: fireStatus ? 2 : 0,
    stationDistanceKm: simState.stationDistanceKm,
    estimatedResponseTimeMin: simState.estimatedResponseTimeMin,
    damageRiskPercentage: simState.damageRiskPercentage
  };
}

// Believable metadata registry for devices
export const BELIEVABLE_DEVICE_PLACEMENTS = [
  { building: 'Salt Lake Sector V Tech Hub', floor: '4th Floor', room: 'Server Room 401-B', technician: 'Rohan Sharma' },
  { building: 'Salt Lake Sector V Tech Hub', floor: '2nd Floor', room: 'Electrical Lab 202', technician: 'Vikram Chatterji' },
  { building: 'Taratala Industrial Area', floor: 'Ground Floor', room: 'Warehouse Bay 3', technician: 'Ananya Sen' },
  { building: 'Behala Commercial Center', floor: '3rd Floor', room: 'Server Room B-302', technician: 'Pooja Banerjee' }
];
