import { HistoryTelemetry } from '../firebase/rtdb';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

/**
 * Predicts fire risk based on telemetry history gradients.
 */
export function predictFireRisk(history: HistoryTelemetry[]): RiskLevel {
  if (!history || history.length < 3) return 'Low';
  
  const lastEntries = history.slice(-5);
  let tempGradient = 0;
  let gasGradient = 0;

  for (let i = 1; i < lastEntries.length; i++) {
    tempGradient += lastEntries[i].temperature - lastEntries[i - 1].temperature;
    gasGradient += lastEntries[i].gas - lastEntries[i - 1].gas;
  }

  const current = lastEntries[lastEntries.length - 1];
  
  if (current.flame || current.fireStatus) return 'Critical';
  
  // High triggers based on combination of raw threshold violations or rapid climbing rate
  if (current.temperature > 45 || current.gas > 950 || (tempGradient >= 3.5 && gasGradient >= 150)) {
    return 'High';
  }
  // Medium triggers
  if (current.temperature > 37 || current.gas > 500 || (tempGradient >= 1.8 && gasGradient >= 70)) {
    return 'Medium';
  }
  return 'Low';
}
