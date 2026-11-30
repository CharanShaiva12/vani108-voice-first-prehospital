export type TriageLevel =
  | "CRITICAL RED"
  | "URGENT YELLOW"
  | "STABLE GREEN"
  | "AWAITING VITALS";

export type ViewMode = "split" | "emt" | "er";

export type VoiceLanguage = "en-IN" | "hi-IN" | "kn-IN" | "ta-IN";

export type ErBayStatus =
  | "STANDBY"
  | "ALERT RECEIVED"
  | "BAY READY"
  | "DIVERTED";

export interface AtmistData {
  age: number | null;
  gender: "Male" | "Female" | "Other" | null;
  incidentLocation: string | null;
  mechanism: string | null;
  systolicBP: number | null;
  diastolicBP: number | null;
  heartRate: number | null;
  spo2: number | null;
  injuries: string[];
  treatments: string[];
  patientPhone: string | null;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  source: "EMT" | "SYSTEM" | "SMS_GATEWAY" | "ER";
  title: string;
  detail: string;
  triage?: TriageLevel;
}

export interface ErChecklistItem {
  id: string;
  label: string;
  priority: "STAT" | "URGENT" | "STANDARD";
  checked: boolean;
}

export interface HandoverState {
  ambulanceId: string;
  corridorId: string;
  hospitalId: string;
  destinationHospital: string;
  etaSeconds: number;
  hasActiveReport: boolean;
  atmist: AtmistData;
  triage: TriageLevel;
  shockIndex: string | null;
  lastTranscript: string;
  isConfirmed: boolean;
  offlineSmsMode: boolean;
  smsPayload: string;
  smsDeliveredAt: string | null;
  erStatus: ErBayStatus;
  divertHospitalId: string | null;
  divertHospital: string | null;
  patientPhone: string;
  abhaId: string;
  abhaConsent: boolean;
  checklist: ErChecklistItem[];
  timeline: TimelineEvent[];
  lastUpdatedAt: string;
}
