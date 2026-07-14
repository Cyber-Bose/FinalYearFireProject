import { LiveTelemetry } from '../firebase/rtdb';
import { getFireSeverity } from '../utils/severity';

/**
 * Auto-generates a descriptive incident summary sentence based on live readings.
 */
export function generateIncidentSummary(
  data: LiveTelemetry | null, 
  roomMeta: { buildingName: string, roomNumber: string, floor: string }
): string {
  if (!data) return 'Command center sensors report offline status. No telemetry synced.';
  
  const severity = getFireSeverity(data.flame, data.gas, data.temperature);
  const location = `${roomMeta.buildingName} (${roomMeta.floor}, ${roomMeta.roomNumber})`;

  if (severity === 'Critical') {
    if (data.flame) {
      return `Active flame sensor triggered with gas levels at ${data.gas} PPM at ${location}. Fire probability is Critical. Evacuate building.`;
    }
    return `Excessive heat readings (${data.temperature.toFixed(1)}°C) and extreme smoke density detected at ${location}. Fire probability is Critical.`;
  }
  
  if (severity === 'High') {
    return `Dangerous temperatures (${data.temperature.toFixed(1)}°C) or highly elevated gas concentration (${data.gas} PPM) detected at ${location}. Fire probability is High.`;
  }

  if (severity === 'Medium') {
    return `Elevated temperature (${data.temperature.toFixed(1)}°C) and gas (${data.gas} PPM) detected together at ${location}. Fire probability is Medium. Monitoring closely.`;
  }

  if (severity === 'Low') {
    return `Minor environmental registers variance detected at ${location} (Temp: ${data.temperature.toFixed(1)}°C, Gas: ${data.gas} PPM). Fire probability is Low.`;
  }

  return `Environmental metrics within safe margins at ${location} (Temp: ${data.temperature.toFixed(1)}°C, Gas: ${data.gas} PPM). Fire probability is Low.`;
}
