import { HistoryTelemetry } from '../firebase/rtdb';

/**
 * Evaluates sensor health and returns maintenance recommendations.
 */
export function checkMaintenanceNeeds(history: HistoryTelemetry[]): string {
  if (!history || history.length < 5) {
    return 'Insufficient environmental logs to evaluate sensor health profiles.';
  }
  
  const lastEntries = history.slice(-10);
  
  const temps = lastEntries.map(e => e.temperature);
  const gasValues = lastEntries.map(e => e.gas);
  
  const getStdDev = (arr: number[]) => {
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const sqDiffs = arr.map(v => Math.pow(v - mean, 2));
    const avgSqDiff = sqDiffs.reduce((a, b) => a + b, 0) / sqDiffs.length;
    return Math.sqrt(avgSqDiff);
  };

  const tempVariance = getStdDev(temps);
  const gasVariance = getStdDev(gasValues);

  // High gas standard deviation suggests sensor degradation or drifting calibration
  if (gasVariance > 90) {
    return 'Gas sensor values are unusually unstable. MQ-2 module recalibration is highly recommended.';
  }
  // High temperature jitter suggests loose pin connections or thermistor fatigue
  if (tempVariance > 5.5) {
    return 'Temperature registers exhibit high variance/jitter. Inspection of ESP32 GPIO connections is recommended.';
  }

  return 'All sensor nodes report stable baseline operations. Calibration parameters within optimal ranges.';
}
