// DEMO DATA — replace with real hardware source later
// Central simulation clock driving all live-feeling demo telemetry drifts.

export interface SimulationState {
  batteryLevels: Record<string, number>;
  weatherTemp: number;
  aqiValue: number;
  offlineDeviceCount: number;
  deviceOnlineStates: Record<string, boolean>;
  stationDistanceKm: number;
  estimatedResponseTimeMin: number;
  damageRiskPercentage: number;
  tickCount: number;
}

class DemoSimulation {
  private state: SimulationState;
  private listeners: Set<(state: SimulationState) => void> = new Set();
  private intervalId: any = null;

  constructor() {
    this.state = {
      batteryLevels: {
        'esp32_sec5_01': 84.5,
        'esp32_sec5_02': 92.1,
        'esp32_sec5_03': 76.8,
        'esp32_sec5_04': 98.2,
      },
      weatherTemp: 32.4, // Celsius in Kolkata
      aqiValue: 64, // Baseline AQI
      offlineDeviceCount: 1,
      deviceOnlineStates: {
        'esp32_sec5_01': true,
        'esp32_sec5_02': true,
        'esp32_sec5_03': true,
        'esp32_sec5_04': false, // Start one device offline
      },
      stationDistanceKm: 1.8,
      estimatedResponseTimeMin: 8,
      damageRiskPercentage: 2,
      tickCount: 0,
    };

    if (typeof window !== 'undefined') {
      this.start();
    }
  }

  private start() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => {
      this.tick();
    }, 5000); // Update simulation parameters every 5s
  }

  private tick() {
    const newState = { ...this.state };
    newState.tickCount += 1;

    // 1. Simulate slow battery drains with occasional charges
    Object.keys(newState.batteryLevels).forEach((id) => {
      let level = newState.batteryLevels[id];
      if (Math.random() < 0.015) { // 1.5% chance to hook up charger / recharge
        level = Math.min(100, level + 15);
      } else {
        // Tiny fraction drain (0.01% to 0.04% per tick)
        level = Math.max(8, level - (0.01 + Math.random() * 0.03));
      }
      newState.batteryLevels[id] = level;
    });

    // 2. Weather temperature and air quality drift
    newState.weatherTemp += (Math.random() - 0.5) * 0.15;
    newState.weatherTemp = Math.min(38.5, Math.max(26.0, newState.weatherTemp));

    newState.aqiValue += Math.round((Math.random() - 0.5) * 6);
    newState.aqiValue = Math.min(190, Math.max(35, newState.aqiValue));

    // 3. Briefly drop nodes offline (simulate packet losses)
    if (Math.random() < 0.06) {
      const ids = ['esp32_sec5_02', 'esp32_sec5_03'];
      const targetId = ids[Math.floor(Math.random() * ids.length)];
      newState.deviceOnlineStates[targetId] = !newState.deviceOnlineStates[targetId];
      
      newState.offlineDeviceCount = Object.values(newState.deviceOnlineStates).filter(state => !state).length;
    }

    this.state = newState;
    this.listeners.forEach((listener) => listener(newState));
  }

  public getState(isFireActive: boolean, severity: string): SimulationState {
    const currentState = { ...this.state };

    // 4. Correlate response metrics with severity levels
    if (isFireActive || severity === 'Critical') {
      currentState.stationDistanceKm = 1.1; // prioritized dispatch lanes
      currentState.estimatedResponseTimeMin = 3 + Math.floor(Math.random() * 3);
      currentState.damageRiskPercentage = 60 + Math.floor(Math.random() * 25);
      currentState.aqiValue = Math.max(160, currentState.aqiValue + 50); // smoke pollution index climb
    } else if (severity === 'High') {
      currentState.stationDistanceKm = 1.4;
      currentState.estimatedResponseTimeMin = 5 + Math.floor(Math.random() * 3);
      currentState.damageRiskPercentage = 30 + Math.floor(Math.random() * 15);
    } else if (severity === 'Medium') {
      currentState.stationDistanceKm = 1.7;
      currentState.estimatedResponseTimeMin = 6 + Math.floor(Math.random() * 3);
      currentState.damageRiskPercentage = 10 + Math.floor(Math.random() * 10);
    } else {
      currentState.stationDistanceKm = 1.8;
      currentState.estimatedResponseTimeMin = 8 + Math.floor(Math.random() * 3);
      currentState.damageRiskPercentage = 0 + Math.floor(Math.random() * 3);
    }

    return currentState;
  }

  public subscribe(listener: (state: SimulationState) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const demoSimulation = new DemoSimulation();
