export interface SeverityConfig {
  tempWarningThreshold: number;      // °C
  tempCriticalThreshold: number;     // °C
  gasWarningThreshold: number;       // PPM
  gasCriticalThreshold: number;      // PPM
}

// Sensible default thresholds (can be updated from a Settings component later)
export const defaultSeverityConfig: SeverityConfig = {
  tempWarningThreshold: 40,
  tempCriticalThreshold: 52,
  gasWarningThreshold: 600,
  gasCriticalThreshold: 1100,
};

export type SeverityLevel = 'No Fire' | 'Low' | 'Medium' | 'High' | 'Critical';

/**
 * Derives fire severity status by combining flame status, gas PPM, and temperature readings.
 */
export function getFireSeverity(
  flame: boolean,
  gas: number,
  temperature: number,
  config: SeverityConfig = defaultSeverityConfig
): SeverityLevel {
  
  // 1. Direct active flame sensor trigger always constitutes a Critical condition
  if (flame) {
    return 'Critical';
  }

  // 2. High heat coupled with heavy smoke density signifies a Critical fire event
  if (temperature >= config.tempCriticalThreshold && gas >= config.gasCriticalThreshold) {
    return 'Critical';
  }

  // 3. Either temperature or gas exceeding critical limits constitutes a High alert state
  if (temperature >= config.tempCriticalThreshold || gas >= config.gasCriticalThreshold) {
    return 'High';
  }

  // 4. Elevated temp and gas together signify a Medium threat
  if (temperature >= config.tempWarningThreshold && gas >= config.gasWarningThreshold) {
    return 'Medium';
  }

  // 5. Singular elevated temp or gas signifies a Low warning
  if (temperature >= config.tempWarningThreshold || gas >= config.gasWarningThreshold) {
    return 'Low';
  }

  // 6. Otherwise, normal environmental ranges
  return 'No Fire';
}
