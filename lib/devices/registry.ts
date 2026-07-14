export interface Device {
  id: string;
  name: string;
  isReal: boolean;
  firebasePath?: string;
  latitude: number;
  longitude: number;
  building: string;
  floor: string;
  room: string;
  userId?: string;
  thresholdValue?: number;
  alertLimit?: number;
  calibrationValue?: number;
  enabled?: boolean;
}

export const devicesRegistry: Device[] = [
  {
    id: "device-001",
    name: "Main Building Sensor Unit",
    isReal: true,
    firebasePath: "FireDetection/Live",
    latitude: 22.572646,
    longitude: 88.363892,
    building: "Salt Lake Sector V Tech Hub",
    floor: "4th Floor",
    room: "Server Room 401-B"
  },
  {
    id: "device-002",
    name: "Taratala Warehouse Node",
    isReal: false,
    latitude: 22.502931,
    longitude: 88.318420,
    building: "Taratala Industrial Area",
    floor: "Ground Floor",
    room: "Warehouse Bay 3"
  },
  {
    id: "device-003",
    name: "Bowbazar Market Node",
    isReal: false,
    latitude: 22.569420,
    longitude: 88.360210,
    building: "Bowbazar Market Complex",
    floor: "2nd Floor",
    room: "Electrical Room A"
  },
  {
    id: "device-004",
    name: "Park Street Office Node",
    isReal: false,
    latitude: 22.553920,
    longitude: 88.352420,
    building: "Park Street Galleria",
    floor: "3rd Floor",
    room: "Network Closet C"
  },
  {
    id: "device-005",
    name: "Salt Lake Sector V Node 2",
    isReal: false,
    latitude: 22.573210,
    longitude: 88.433910,
    building: "Sector V Tech Hub",
    floor: "2nd Floor",
    room: "Electrical Lab 202"
  }
];
