export interface PastIncident {
  title: string;
  location: string;
  date: string;
  description: string;
  casualties: string;
  category: 'market' | 'residential' | 'industrial' | 'hospital' | 'commercial';
  lat: number;
  lng: number;
  lessons: string;
}

export const pastIncidents: PastIncident[] = [
  {
    title: "AMRI Hospital Fire (Dhakuria)",
    location: "Dhakuria, South Kolkata",
    date: "December 9, 2011",
    description: "A catastrophic fire broke out in the basement of the AMRI hospital building, quickly filling the upper floors with toxic smoke. The lack of open ventilation and smoke detectors trapped patients and staff.",
    casualties: "92 casualties reported (mostly patients)",
    category: "hospital",
    lat: 22.511310,
    lng: 88.368810,
    lessons: "Strict enforcement of code prohibiting storage of inflammables in basements and mandatory independent fire escapes in medical units."
  },
  {
    title: "Stephen Court Fire (Park Street)",
    location: "Park Street, Central Kolkata",
    date: "March 23, 2010",
    description: "A major fire broke out in the multi-story heritage residential-commercial complex Stephen Court. Blocked emergency exits and lack of access keys trapped residents on the upper levels.",
    casualties: "43 casualties reported",
    category: "residential",
    lat: 22.551910,
    lng: 88.353210,
    lessons: "Emergency exit gates must remain unlocked and keyless at all times. Extension ladders and fire escapes are mandatory for high-rises."
  },
  {
    title: "Nandaram Market Fire (Burrabazar)",
    location: "Burrabazar, North Kolkata",
    date: "January 12, 2008",
    description: "One of the longest-burning market fires in Kolkata's history, lasting over 100 hours. The congested Burrabazar lanes blocked fire truck entry and the market lacked internal hydrants.",
    casualties: "No direct deaths, extensive property loss (>1000 shops)",
    category: "market",
    lat: 22.581500,
    lng: 88.351200,
    lessons: "De-congestion of commercial areas, creation of localized underground water sumps, and installation of automatic fire sprinklers in wholesale hubs."
  },
  {
    title: "Taratala Warehousing Hub Outbreak",
    location: "Taratala Industrial Area, West Kolkata",
    date: "November 5, 2018",
    description: "A massive fire swept through a chemical and plastic packaging storage warehouse. High fuel loads of polymer compounds caused intense heat and release of noxious fumes, requiring 20 fire engines.",
    casualties: "2 casualties, complete building structural collapse",
    category: "industrial",
    lat: 22.502931,
    lng: 88.318420,
    lessons: "Strict spacing limits between commercial storehouses, proper ventilation systems for noxious fumes, and automated chemical foaming units."
  },
  {
    title: "Bowbazar Commercial Complex Fire",
    location: "Bowbazar, Central Kolkata",
    date: "June 14, 2022",
    description: "An electrical short-circuit in a commercial jewelry manufacturing unit triggered a fire that spread across dense wooden attics of surrounding structures, causing panic.",
    casualties: "1 casualty, 4 buildings severely damaged",
    category: "commercial",
    lat: 22.569420,
    lng: 88.360210,
    lessons: "Mandatory regular rewiring auditing, replacement of wooden building frameworks with fire-retardant structural elements, and portable fire extinguishers on each floor."
  }
];
