export interface EmergencyContact {
  name: string;
  type: 'fire' | 'ambulance' | 'police' | 'disaster';
  address: string;
  phone: string;
  lat: number;
  lng: number;
}

export const emergencyContacts: EmergencyContact[] = [
  // Fire Stations
  {
    name: "Kolkata Fire Brigade HQ",
    type: "fire",
    address: "13D, Mirza Ghalib Street, Esplanade, Kolkata - 700016",
    phone: "03322521165",
    lat: 22.565400,
    lng: 88.352600
  },
  {
    name: "Bowbazar Fire Station",
    type: "fire",
    address: "1A, S.N. Banerjee Road, Bowbazar, Kolkata - 700012",
    phone: "03322120404",
    lat: 22.569420,
    lng: 88.360210
  },
  {
    name: "Park Street Fire Station",
    type: "fire",
    address: "Mirza Ghalib Street, Park Street Crossing, Kolkata - 700016",
    phone: "03322294455",
    lat: 22.553920,
    lng: 88.352420
  },
  {
    name: "Behala Fire Station",
    type: "fire",
    address: "Diamond Harbour Road, Behala, Kolkata - 700034",
    phone: "03324467099",
    lat: 22.502931,
    lng: 88.318420
  },
  {
    name: "Salt Lake Sector V Fire Station",
    type: "fire",
    address: "GP Block, Sector V, Salt Lake City, Kolkata - 700091",
    phone: "03323577777",
    lat: 22.573210,
    lng: 88.433910
  },
  {
    name: "Howrah Fire Station",
    type: "fire",
    address: "22, Mahatma Gandhi Road, Howrah - 711101",
    phone: "03326412222",
    lat: 22.585500,
    lng: 88.320400
  },
  // Ambulances
  {
    name: "West Bengal Emergency Ambulance (102)",
    type: "ambulance",
    address: "State HQ, Salt Lake, Kolkata",
    phone: "102",
    lat: 22.580210,
    lng: 88.410210
  },
  {
    name: "AMRI Hospital Ambulance Services",
    type: "ambulance",
    address: "P-4, Gariahat Road Block A, Dhakuria, Kolkata - 700029",
    phone: "03366800000",
    lat: 22.511310,
    lng: 88.368810
  },
  {
    name: "Apollo Multispecialty Ambulance Line",
    type: "ambulance",
    address: "58, Canal Circular Road, Kadapara, Kolkata - 700054",
    phone: "03323203040",
    lat: 22.568410,
    lng: 88.397710
  },
  // Police
  {
    name: "Kolkata Police Control Room",
    type: "police",
    address: "18, Lalbazar Street, Bowbazar, Kolkata - 700001",
    phone: "100",
    lat: 22.573610,
    lng: 88.351910
  },
  {
    name: "Salt Lake Sector V Police Outpost",
    type: "police",
    address: "Sector V Block EP, Salt Lake, Kolkata - 700091",
    phone: "03323571212",
    lat: 22.571910,
    lng: 88.435510
  },
  // Disaster Management
  {
    name: "West Bengal Disaster Management Dept",
    type: "disaster",
    address: "Nabanna Building, 5th Floor, Howrah - 711102",
    phone: "03322143526",
    lat: 22.578500,
    lng: 88.324200
  }
];
