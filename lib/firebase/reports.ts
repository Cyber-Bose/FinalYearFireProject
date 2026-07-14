import { emergencyContacts, EmergencyContact } from '../data/emergency-contacts';

export interface CrowdsourcedReport {
  id?: string;
  reporterName: string;
  reporterPhone: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  latitude: number;
  longitude: number;
  photoUrl: string; // fallback base64 string or standard URL
  nearestStation: string;
  distanceToStation: number; // in km
  timestamp: number;
  status: 'pending' | 'acknowledged' | 'resolved';
}

// Emergency station list filtered from primary directory
export const emergencyStations: EmergencyContact[] = emergencyContacts.filter(c => c.type === 'fire');

// Haversine formula to compute distance in km
export function getHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

// Calculate nearest station
export function getNearestStation(lat: number, lng: number) {
  let nearest = emergencyStations[0];
  let minDistance = getHaversineDistance(lat, lng, nearest.lat, nearest.lng);

  for (let i = 1; i < emergencyStations.length; i++) {
    const d = getHaversineDistance(lat, lng, emergencyStations[i].lat, emergencyStations[i].lng);
    if (d < minDistance) {
      minDistance = d;
      nearest = emergencyStations[i];
    }
  }

  return {
    station: nearest,
    distance: minDistance
  };
}

// Convert photo file to base64 encoding (completely local)
export async function uploadReportPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read photo file as base64."));
    reader.readAsDataURL(file);
  });
}

export const defaultReportsList: CrowdsourcedReport[] = [
  {
    id: "report_mock_1",
    reporterName: "Sarthak Sen",
    reporterPhone: "+91 98765 43210",
    description: "Massive smoke coming from the old chemical godown. Smells like sulfur. Zonal sirens active.",
    severity: "Critical",
    latitude: 22.572646,
    longitude: 88.363892,
    photoUrl: "https://images.unsplash.com/photo-1508873696983-2df519f0397e?w=800",
    nearestStation: "Kolkata Fire Brigade HQ",
    distanceToStation: 1.2,
    timestamp: Date.now() - 1000 * 60 * 10,
    status: "pending"
  },
  {
    id: "report_mock_2",
    reporterName: "Anirban Roy",
    reporterPhone: "+91 90012 34567",
    description: "Live wire fell near the market entrance. Sparking continuously and blocking pedestrian path.",
    severity: "High",
    latitude: 22.569420,
    longitude: 88.360210,
    photoUrl: "https://images.unsplash.com/photo-1542382257-201b7f70ec7b?w=800",
    nearestStation: "Bowbazar Fire Station",
    distanceToStation: 0.3,
    timestamp: Date.now() - 1000 * 60 * 45,
    status: "pending"
  },
  {
    id: "report_mock_3",
    reporterName: "Priti Banerjee",
    reporterPhone: "+91 98799 98888",
    description: "South stairwell at Metro station is completely blocked by wooden planks and construction materials.",
    severity: "Medium",
    latitude: 22.553920,
    longitude: 88.352420,
    photoUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800",
    nearestStation: "Park Street Fire Station",
    distanceToStation: 0.1,
    timestamp: Date.now() - 1000 * 60 * 120,
    status: "acknowledged"
  }
];

// Save report to localStorage
export async function submitReport(
  reportData: Omit<CrowdsourcedReport, 'photoUrl'>,
  photoFile: File | null
): Promise<string> {
  if (typeof window === 'undefined') {
    throw new Error("Cannot submit report from server environment.");
  }

  let photoUrl = '';
  if (photoFile) {
    photoUrl = await uploadReportPhoto(photoFile);
  }

  const { station, distance } = getNearestStation(reportData.latitude, reportData.longitude);

  let id = '';
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    id = crypto.randomUUID();
  } else {
    id = `report_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  }

  const docData: CrowdsourcedReport = {
    ...reportData,
    id,
    photoUrl,
    nearestStation: station.name,
    distanceToStation: distance,
    timestamp: Date.now(),
    status: 'pending'
  };

  try {
    const raw = localStorage.getItem('iginis_crowdsourced_reports');
    let reports: CrowdsourcedReport[] = [];
    if (raw) {
      try {
        reports = JSON.parse(raw);
      } catch (parseErr) {
        reports = [...defaultReportsList];
      }
      if (!Array.isArray(reports) || reports.length === 0) {
        reports = [...defaultReportsList];
      }
    } else {
      reports = [...defaultReportsList];
    }

    reports.push(docData);
    localStorage.setItem('iginis_crowdsourced_reports', JSON.stringify(reports));
    return id;
  } catch (error: any) {
    console.error("Failed to write report to localStorage:", error);
    throw new Error(error.message || "Failed to submit report. Storage may be full.");
  }
}

// Get all reports sorted by newest first (with automatic seed trigger)
export async function fetchReports(): Promise<CrowdsourcedReport[]> {
  if (typeof window === 'undefined') {
    return defaultReportsList;
  }

  try {
    const raw = localStorage.getItem('iginis_crowdsourced_reports');
    if (!raw) {
      localStorage.setItem('iginis_crowdsourced_reports', JSON.stringify(defaultReportsList));
      return [...defaultReportsList];
    }
    let reports: CrowdsourcedReport[] = [];
    try {
      reports = JSON.parse(raw);
    } catch (parseErr) {
      reports = [...defaultReportsList];
      localStorage.setItem('iginis_crowdsourced_reports', JSON.stringify(reports));
    }
    if (!Array.isArray(reports) || reports.length === 0) {
      reports = [...defaultReportsList];
      localStorage.setItem('iginis_crowdsourced_reports', JSON.stringify(reports));
    }
    return reports.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error("Failed to fetch reports from localStorage:", error);
    return defaultReportsList;
  }
}

// Update report status
export async function updateReportStatus(
  reportId: string,
  status: 'pending' | 'acknowledged' | 'resolved'
): Promise<void> {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const raw = localStorage.getItem('iginis_crowdsourced_reports');
    if (!raw) return;
    const reports = JSON.parse(raw) as CrowdsourcedReport[];
    const updatedReports = reports.map(r => r.id === reportId ? { ...r, status } : r);
    localStorage.setItem('iginis_crowdsourced_reports', JSON.stringify(updatedReports));
  } catch (error) {
    console.error("Failed to update report status in localStorage:", error);
  }
}

const fallbackPhotos = [
  "https://images.unsplash.com/photo-1508873696983-2df519f0397e?w=800", // chemical godown fire
  "https://images.unsplash.com/photo-1542382257-201b7f70ec7b?w=800", // downed line sparking
  "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800", // smoke / safety exit blocked
  "https://images.unsplash.com/photo-1492724441997-5dc865305da7?w=800", // active response scene
  "https://images.unsplash.com/photo-1606276964002-f8533d1bfa16?w=800"  // intense fire flame
];

export function getReportPhoto(photoUrl: string | undefined | null, reportId: string | undefined): string {
  const isInvalid = !photoUrl || 
                    photoUrl.trim() === '' || 
                    photoUrl.includes('placeholder') || 
                    photoUrl.includes('base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiB2aWV3Qm94PSIwIDAgMzAwIDIwMCIgc3R5bGU9ImJhY2tncm91bmQ6Ignis-Guard;IHBhZGQ6IDBweDsiPjwvc3ZnPg==');
  
  if (isInvalid) {
    const idString = reportId || 'default';
    let hash = 0;
    for (let i = 0; i < idString.length; i++) {
      hash = idString.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % fallbackPhotos.length;
    return fallbackPhotos[index];
  }
  
  return photoUrl;
}

// Delete report from localStorage
export async function deleteReport(reportId: string): Promise<void> {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const raw = localStorage.getItem('iginis_crowdsourced_reports');
    if (!raw) return;
    const reports = JSON.parse(raw) as CrowdsourcedReport[];
    const filteredReports = reports.filter(r => r.id !== reportId);
    localStorage.setItem('iginis_crowdsourced_reports', JSON.stringify(filteredReports));
  } catch (error) {
    console.error("Failed to delete report from localStorage:", error);
  }
}
