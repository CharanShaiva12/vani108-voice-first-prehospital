import { AtmistData, TriageLevel } from "./types";

function abbreviateMechanism(mechanism: string | null): string {
  if (!mechanism) return "UNK";
  const m = mechanism.toLowerCase();
  if (m.includes("bike") || m.includes("two-wheeler")) return "BIKE";
  if (m.includes("road traffic")) return "RTA";
  if (m.includes("stemi") || m.includes("coronary")) return "STEMI";
  if (m.includes("stroke")) return "STROKE";
  if (m.includes("fall")) return "FALL";
  if (m.includes("snake")) return "SNAKE";
  if (m.includes("burn")) return "BURN";
  return mechanism.replace(/[^A-Za-z0-9]/g, "").slice(0, 8).toUpperCase() || "MED";
}

function shortTriage(triage: TriageLevel): string {
  switch (triage) {
    case "CRITICAL RED":
      return "RED";
    case "URGENT YELLOW":
      return "YEL";
    case "STABLE GREEN":
      return "GRN";
    default:
      return "WAIT";
  }
}

export function buildSmsPayload(
  ambulanceId: string,
  atmist: AtmistData,
  shockIndex: string | null,
  triage: TriageLevel
): string {
  const ambCode = ambulanceId.replace(/[^A-Za-z0-9-]/g, "");
  const gCode = atmist.gender ? atmist.gender[0] : "U";
  const aCode = atmist.age !== null ? String(atmist.age) : "NA";
  const mech = abbreviateMechanism(atmist.mechanism);
  const bp =
    atmist.systolicBP !== null && atmist.diastolicBP !== null
      ? `BP${atmist.systolicBP}/${atmist.diastolicBP}`
      : "BP-NA";
  const hr = atmist.heartRate !== null ? `HR${atmist.heartRate}` : "HR-NA";
  const spo2 = atmist.spo2 !== null ? `SPO2-${atmist.spo2}` : "SPO2-NA";
  const si = shockIndex !== null ? `SI${shockIndex}` : "SI-NA";
  const tri = shortTriage(triage);

  const packet = `VANI108|${ambCode}|${gCode}${aCode}|${mech}|${bp}|${hr}|${spo2}|${si}|${tri}`;
  return packet.slice(0, 160);
}
