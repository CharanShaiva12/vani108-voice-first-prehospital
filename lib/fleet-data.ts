export interface AmbulanceUnit {
  id: string;
  label: string;
  unitType: string;
  baseLocation: string;
  defaultCorridorId: string;
  lat: number;
  lng: number;
}

export interface HospitalFacility {
  id: string;
  name: string;
  careLevel: string;
  distanceKm: number;
  corridorId: string;
  lat: number;
  lng: number;
}

export interface CorridorConfig {
  id: string;
  name: string;
  stretchLabel: string;
  defaultHospitalId: string;
  alternateHospitalIds: [string, string];
  voiceKeywords: RegExp[];
}

export const AMBULANCE_FLEET: AmbulanceUnit[] = [
  { id: "KA-09-G-1081", label: "KA-09-G-1081 (ALS Unit 1, Mysuru City)", unitType: "ALS Unit 1", baseLocation: "Mysuru City", defaultCorridorId: "nh275-mysuru-srirangapatna", lat: 12.2958, lng: 76.6394 },
  { id: "KA-09-G-1082", label: "KA-09-G-1082 (ALS Unit 2, Kuvempunagar)", unitType: "ALS Unit 2", baseLocation: "Kuvempunagar", defaultCorridorId: "nh275-mysuru-srirangapatna", lat: 12.2835, lng: 76.6254 },
  { id: "KA-09-G-1083", label: "KA-09-G-1083 (BLS Unit 3, Bogadi Ring Road)", unitType: "BLS Unit 3", baseLocation: "Bogadi Ring Road", defaultCorridorId: "nh275-mysuru-srirangapatna", lat: 12.3078, lng: 76.6095 },
  { id: "KA-09-G-1084", label: "KA-09-G-1084 (Trauma ALS 4, Srirangapatna Toll)", unitType: "Trauma ALS 4", baseLocation: "Srirangapatna Toll", defaultCorridorId: "nh275-mysuru-srirangapatna", lat: 12.4181, lng: 76.6947 },
  { id: "KA-09-G-1085", label: "KA-09-G-1085 (ALS Unit 5, Pandavapura Cross)", unitType: "ALS Unit 5", baseLocation: "Pandavapura Cross", defaultCorridorId: "nh275-mandya-maddur", lat: 12.4730, lng: 76.7620 },
  { id: "KA-09-G-1086", label: "KA-09-G-1086 (Trauma ALS 6, Mandya Central)", unitType: "Trauma ALS 6", baseLocation: "Mandya Central", defaultCorridorId: "nh275-mandya-maddur", lat: 12.5218, lng: 76.8951 },
  { id: "KA-09-G-1087", label: "KA-09-G-1087 (BLS Unit 7, Maddur Bypass)", unitType: "BLS Unit 7", baseLocation: "Maddur Bypass", defaultCorridorId: "nh275-mandya-maddur", lat: 12.5844, lng: 77.0439 },
  { id: "KA-09-G-1088", label: "KA-09-G-1088 (ALS Unit 8, Nidaghatta)", unitType: "ALS Unit 8", baseLocation: "Nidaghatta", defaultCorridorId: "nh275-channapatna-ramanagara", lat: 12.6152, lng: 77.1225 },
  { id: "KA-09-G-1089", label: "KA-09-G-1089 (Trauma ALS 9, Channapatna)", unitType: "Trauma ALS 9", baseLocation: "Channapatna", defaultCorridorId: "nh275-channapatna-ramanagara", lat: 12.6518, lng: 77.2067 },
  { id: "KA-09-G-1090", label: "KA-09-G-1090 (ALS Unit 10, Ramanagara Town)", unitType: "ALS Unit 10", baseLocation: "Ramanagara Town", defaultCorridorId: "nh275-channapatna-ramanagara", lat: 12.7209, lng: 77.2799 },
  { id: "KA-09-G-1091", label: "KA-09-G-1091 (BLS Unit 11, Bidadi Industrial Zone)", unitType: "BLS Unit 11", baseLocation: "Bidadi Industrial Zone", defaultCorridorId: "nh275-bidadi-kengeri", lat: 12.7972, lng: 77.3867 },
  { id: "KA-09-G-1092", label: "KA-09-G-1092 (Trauma ALS 12, Kengeri Junction)", unitType: "Trauma ALS 12", baseLocation: "Kengeri Junction", defaultCorridorId: "nh275-bidadi-kengeri", lat: 12.9077, lng: 77.4820 },
  { id: "KA-09-G-1093", label: "KA-09-G-1093 (ALS Unit 13, Rajarajeshwari Nagar)", unitType: "ALS Unit 13", baseLocation: "Rajarajeshwari Nagar", defaultCorridorId: "nh275-bidadi-kengeri", lat: 12.9149, lng: 77.5196 },
  { id: "KA-09-G-1094", label: "KA-09-G-1094 (Cardiac ICU 14, Mysuru South)", unitType: "Cardiac ICU 14", baseLocation: "Mysuru South", defaultCorridorId: "nh275-mysuru-srirangapatna", lat: 12.2750, lng: 76.6520 },
  { id: "KA-09-G-1095", label: "KA-09-G-1095 (Highway Trauma 15, Hinkal Flyover)", unitType: "Highway Trauma 15", baseLocation: "Hinkal Flyover", defaultCorridorId: "nh275-mysuru-srirangapatna", lat: 12.3264, lng: 76.6012 },
];

export const HOSPITAL_NETWORK: HospitalFacility[] = [
  { id: "hosp-jss-mysuru", name: "JSS Hospital, Ramanuja Road, Mysuru", careLevel: "Trauma Level 1", distanceKm: 6.5, corridorId: "nh275-mysuru-srirangapatna", lat: 12.2995, lng: 76.6542 },
  { id: "hosp-apollo-mysuru", name: "Apollo BGS Hospitals, Kuvempunagar, Mysuru", careLevel: "Tertiary Care", distanceKm: 7.2, corridorId: "nh275-mysuru-srirangapatna", lat: 12.2862, lng: 76.6285 },
  { id: "hosp-manipal-mysuru", name: "Manipal Hospital, Hebbal Ring Road, Mysuru", careLevel: "Multi-Specialty", distanceKm: 8.4, corridorId: "nh275-mysuru-srirangapatna", lat: 12.3455, lng: 76.6184 },
  { id: "hosp-kr-mysuru", name: "K.R. Hospital, Irwin Road, Mysuru", careLevel: "Govt District Trauma", distanceKm: 5.8, corridorId: "nh275-mysuru-srirangapatna", lat: 12.3132, lng: 76.6512 },
  { id: "hosp-narayana-mysuru", name: "Narayana Multispeciality Hospital, Devanur, Mysuru", careLevel: "Cardiac and Trauma", distanceKm: 9.1, corridorId: "nh275-mysuru-srirangapatna", lat: 12.3372, lng: 76.6805 },
  { id: "hosp-cauvery-mysuru", name: "Cauvery Heart and Multispeciality Hospital, Bannimantap, Mysuru", careLevel: "Emergency Care", distanceKm: 6.0, corridorId: "nh275-mysuru-srirangapatna", lat: 12.3278, lng: 76.6548 },
  { id: "hosp-srirangapatna-gh", name: "Srirangapatna Taluk General Hospital, NH-275", careLevel: "Highway Stabilization", distanceKm: 4.5, corridorId: "nh275-mysuru-srirangapatna", lat: 12.4237, lng: 76.6828 },
  { id: "hosp-mims-mandya", name: "MIMS District Hospital, Mandya", careLevel: "Govt Medical College ER", distanceKm: 6.2, corridorId: "nh275-mandya-maddur", lat: 12.5245, lng: 76.8982 },
  { id: "hosp-sanjo-mandya", name: "Sanjo Hospital, Ummadahalli NH-275, Mandya", careLevel: "Highway Trauma", distanceKm: 5.0, corridorId: "nh275-mandya-maddur", lat: 12.5410, lng: 76.9350 },
  { id: "hosp-maddur-gh", name: "Maddur Taluk General Hospital, NH-275", careLevel: "Emergency Stabilization", distanceKm: 4.8, corridorId: "nh275-mandya-maddur", lat: 12.5860, lng: 77.0462 },
  { id: "hosp-bjl-channapatna", name: "B.J.L. Hospital and Trauma Centre, Channapatna", careLevel: "Orthopedic and Trauma", distanceKm: 5.3, corridorId: "nh275-channapatna-ramanagara", lat: 12.6535, lng: 77.2090 },
  { id: "hosp-ramanagara-dh", name: "Ramanagara District Hospital, B.M. Road", careLevel: "Govt District ER", distanceKm: 6.4, corridorId: "nh275-channapatna-ramanagara", lat: 12.7230, lng: 77.2835 },
  { id: "hosp-bgs-bidadi", name: "BGS Jeev Multi Specialty Hospital, Bidadi", careLevel: "Industrial and Highway ER", distanceKm: 5.7, corridorId: "nh275-bidadi-kengeri", lat: 12.8012, lng: 77.3905 },
  { id: "hosp-rajarajeswari-blr", name: "Rajarajeswari Medical College and Hospital, Mysore Road, Bengaluru", careLevel: "Tertiary Trauma", distanceKm: 7.6, corridorId: "nh275-bidadi-kengeri", lat: 12.8967, lng: 77.4608 },
  { id: "hosp-bgs-kengeri", name: "BGS Gleneagles Global Hospital, Kengeri, Bengaluru", careLevel: "Quaternary Trauma", distanceKm: 8.9, corridorId: "nh275-bidadi-kengeri", lat: 12.9052, lng: 77.4922 },
];

export const NH275_CORRIDORS: CorridorConfig[] = [
  {
    id: "nh275-mysuru-srirangapatna",
    name: "Mysuru to Srirangapatna (NH-275 Km 0 to 18)",
    stretchLabel: "NH-275 Km 0 to 18",
    defaultHospitalId: "hosp-jss-mysuru",
    alternateHospitalIds: ["hosp-apollo-mysuru", "hosp-manipal-mysuru"],
    voiceKeywords: [/\bsrirangapatna\b/i, /\bmysuru\b/i, /\bmysore\b/i, /\bhinkal\b/i],
  },
  {
    id: "nh275-mandya-maddur",
    name: "Mandya to Maddur (NH-275 Km 40 to 65)",
    stretchLabel: "NH-275 Km 40 to 65",
    defaultHospitalId: "hosp-mims-mandya",
    alternateHospitalIds: ["hosp-sanjo-mandya", "hosp-jss-mysuru"],
    voiceKeywords: [/\bmandya\b/i, /\bmaddur\b/i, /\bummadahalli\b/i, /\bpandavapura\b/i],
  },
  {
    id: "nh275-channapatna-ramanagara",
    name: "Channapatna to Ramanagara (NH-275 Km 75 to 98)",
    stretchLabel: "NH-275 Km 75 to 98",
    defaultHospitalId: "hosp-ramanagara-dh",
    alternateHospitalIds: ["hosp-bjl-channapatna", "hosp-rajarajeswari-blr"],
    voiceKeywords: [/\bchannapatna\b/i, /\bramanagara\b/i, /\bramanagaram\b/i, /\bnidaghatta\b/i],
  },
  {
    id: "nh275-bidadi-kengeri",
    name: "Bidadi to Kengeri Approach (NH-275 Km 105 to 128)",
    stretchLabel: "NH-275 Km 105 to 128",
    defaultHospitalId: "hosp-rajarajeswari-blr",
    alternateHospitalIds: ["hosp-bgs-kengeri", "hosp-bgs-bidadi"],
    voiceKeywords: [/\bbidadi\b/i, /\bkengeri\b/i, /\bbengaluru\b/i, /\bbangalore\b/i],
  },
];

export function getAmbulanceById(id: string): AmbulanceUnit {
  return AMBULANCE_FLEET.find((a) => a.id === id) ?? AMBULANCE_FLEET[0];
}

export function getHospitalById(id: string): HospitalFacility {
  return HOSPITAL_NETWORK.find((h) => h.id === id) ?? HOSPITAL_NETWORK[0];
}

export function getCorridorById(id: string): CorridorConfig {
  return NH275_CORRIDORS.find((c) => c.id === id) ?? NH275_CORRIDORS[0];
}

export function detectCorridorFromTranscript(
  transcript: string
): CorridorConfig | null {
  for (const corridor of NH275_CORRIDORS) {
    if (corridor.voiceKeywords.some((re) => re.test(transcript))) {
      return corridor;
    }
  }
  return null;
}

export function computeEtaSecondsFromDistance(distanceKm: number): number {
  // ~1.1 min per km average 108 ambulance highway speed
  return Math.max(240, Math.round(distanceKm * 66));
}
