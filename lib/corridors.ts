export interface CorridorConfig {
  id: string;
  name: string;
  stretchLabel: string;
  primaryHospital: string;
  baseEtaMinutes: number;
  baseEtaSeconds: number;
  alternateHospitals: [string, string];
  voiceKeywords: RegExp[];
}

export const NH275_CORRIDORS: CorridorConfig[] = [
  {
    id: "nh275-mysuru-srirangapatna",
    name: "Corridor 1: Mysuru to Srirangapatna Stretch (NH-275 Km 0 to 18)",
    stretchLabel: "NH-275 Km 0 to 18 (Mysuru - Srirangapatna)",
    primaryHospital: "JSS Hospital, Ramanuja Road, Mysuru",
    baseEtaMinutes: 7,
    baseEtaSeconds: 7 * 60,
    alternateHospitals: [
      "Apollo BGS Hospitals, Kuvempunagar, Mysuru (4.2 km)",
      "Manipal Hospital, Hebbal Ring Road, Mysuru (6.8 km)",
    ],
    voiceKeywords: [/\bsrirangapatna\b/i, /\bmysuru\b/i, /\bmysore\b/i],
  },
  {
    id: "nh275-mandya-maddur",
    name: "Corridor 2: Mandya to Maddur Highway Stretch (NH-275 Km 40 to 65)",
    stretchLabel: "NH-275 Km 40 to 65 (Mandya - Maddur)",
    primaryHospital: "MIMS District Hospital, Mandya",
    baseEtaMinutes: 8,
    baseEtaSeconds: 8 * 60,
    alternateHospitals: [
      "Sanjo Hospital, NH-275 Ummadahalli, Mandya (3.5 km)",
      "JSS Hospital, Mysuru (42 km)",
    ],
    voiceKeywords: [/\bmandya\b/i, /\bmaddur\b/i, /\bummadahalli\b/i],
  },
  {
    id: "nh275-channapatna-ramanagara",
    name: "Corridor 3: Channapatna to Ramanagara Stretch (NH-275 Km 75 to 98)",
    stretchLabel: "NH-275 Km 75 to 98 (Channapatna - Ramanagara)",
    primaryHospital: "Ramanagara District Hospital, NH-275",
    baseEtaMinutes: 9,
    baseEtaSeconds: 9 * 60,
    alternateHospitals: [
      "B.J.L. Hospital and Trauma Centre, Channapatna (4.8 km)",
      "Rajarajeswari Medical College and Hospital, Bengaluru (34 km)",
    ],
    voiceKeywords: [/\bchannapatna\b/i, /\bramanagara\b/i, /\bramanagaram\b/i],
  },
  {
    id: "nh275-bidadi-kengeri",
    name: "Corridor 4: Bidadi to Kengeri Bengaluru Approach (NH-275 Km 105 to 128)",
    stretchLabel: "NH-275 Km 105 to 128 (Bidadi - Kengeri)",
    primaryHospital:
      "Rajarajeswari Medical College and Hospital, Mysore Road, Bengaluru",
    baseEtaMinutes: 8,
    baseEtaSeconds: 8 * 60,
    alternateHospitals: [
      "BGS Gleneagles Global Hospital, Kengeri, Bengaluru (5.4 km)",
      "BGS Jeev Multi Specialty Hospital, NH-275 Bidadi (6.1 km)",
    ],
    voiceKeywords: [/\bbidadi\b/i, /\bkengeri\b/i, /\bbengaluru\b/i, /\bbangalore\b/i],
  },
];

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
