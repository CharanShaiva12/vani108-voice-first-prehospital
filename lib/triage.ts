import { AtmistData, ErChecklistItem, TriageLevel } from "./types";

export function calculateShockIndex(
  heartRate: number | null,
  systolicBP: number | null
): string | null {
  if (heartRate === null || systolicBP === null || systolicBP <= 0) {
    return null;
  }
  return (heartRate / systolicBP).toFixed(2);
}

export function classifyTriage(
  atmist: AtmistData,
  shockIndexStr: string | null
): TriageLevel {
  const si = shockIndexStr !== null ? parseFloat(shockIndexStr) : null;
  const sbp = atmist.systolicBP;
  const spo2 = atmist.spo2;

  if (
    (si !== null && si > 1.0) ||
    (sbp !== null && sbp < 90) ||
    (spo2 !== null && spo2 < 90)
  ) {
    return "CRITICAL RED";
  }

  if (
    (si !== null && si >= 0.8) ||
    (sbp !== null && sbp < 100) ||
    (spo2 !== null && spo2 < 94)
  ) {
    return "URGENT YELLOW";
  }

  if (sbp !== null || atmist.heartRate !== null || spo2 !== null) {
    return "STABLE GREEN";
  }

  return "AWAITING VITALS";
}

export function generateErChecklist(
  atmist: AtmistData,
  triage: TriageLevel,
  previousCheckedMap: Record<string, boolean> = {}
): ErChecklistItem[] {
  const items: Array<{ id: string; label: string; priority: "STAT" | "URGENT" | "STANDARD" }> = [];
  const textBlob = [
    atmist.mechanism ?? "",
    ...atmist.injuries,
    ...atmist.treatments,
  ]
    .join(" ")
    .toLowerCase();

  const isTrauma =
    /bike|crash|trauma|fracture|cut|bleed|laceration|rta|fall|tourniquet|thigh|head/.test(
      textBlob
    );
  const isCardiac =
    /chest pain|stemi|cardiac|heart|mi|aspirin|nitro|sweating|left arm/.test(
      textBlob
    );
  const isStroke =
    /stroke|weakness|slurred|facial|paralysis|aphasia|neuro/.test(textBlob);

  if (triage === "CRITICAL RED") {
    items.push({
      id: "bay-1",
      label: isCardiac
        ? "Activate Resuscitation Bay 1 and Cath Lab"
        : isStroke
        ? "Activate Stroke Code and CT Scan Bay"
        : "Activate Trauma Bay 1",
      priority: "STAT",
    });
  } else if (triage === "URGENT YELLOW") {
    items.push({
      id: "bay-2",
      label: "Prepare Priority Bay 2 for Urgent Assessment",
      priority: "URGENT",
    });
  }

  if (
    isTrauma &&
    (triage === "CRITICAL RED" ||
      (atmist.systolicBP !== null && atmist.systolicBP < 95) ||
      /cut|bleed|tourniquet|laceration/.test(textBlob))
  ) {
    items.push({
      id: "blood-crossmatch",
      label: "Cross-match 2 Units O-Negative Blood",
      priority: "STAT",
    });
    items.push({
      id: "ortho-vascular",
      label: "Page Orthopedics and Vascular Surgeon",
      priority: "STAT",
    });
  }

  if (isCardiac) {
    items.push({
      id: "ecg-cardio",
      label: "Prepare 12-Lead ECG and Page On-Call Cardiologist",
      priority: "STAT",
    });
    items.push({
      id: "pci-prep",
      label: "Ready Thrombolysis / Primary PCI Protocol",
      priority: "URGENT",
    });
  }

  if (isStroke) {
    items.push({
      id: "neuro-ct",
      label: "Clear Non-Contrast Head CT and Page Neurologist",
      priority: "STAT",
    });
    items.push({
      id: "glucose-tpa",
      label: "Prepare Point-of-Care Glucose and tPA Eligibility Check",
      priority: "URGENT",
    });
  }

  if (
    (atmist.spo2 !== null && atmist.spo2 < 94) ||
    (atmist.systolicBP !== null && atmist.systolicBP < 100) ||
    triage === "CRITICAL RED"
  ) {
    items.push({
      id: "o2-iv",
      label: "Prepare High-Flow Oxygen and IV Resuscitation",
      priority: "STAT",
    });
  }

  if (items.length === 0 && (atmist.mechanism || atmist.injuries.length > 0)) {
    items.push({
      id: "triage-desk",
      label: "Assign Triage Nurse for Standard En-Route Handover",
      priority: "STANDARD",
    });
  }

  return items.map((item) => ({
    ...item,
    checked: Boolean(previousCheckedMap[item.id]),
  }));
}

export function buildAudioReadback(
  atmist: AtmistData,
  shockIndex: string | null,
  triage: TriageLevel,
  hospitalName: string
): string {
  const parts: string[] = [];
  if (atmist.systolicBP !== null && atmist.diastolicBP !== null) {
    parts.push(`BP ${atmist.systolicBP} by ${atmist.diastolicBP}`);
  } else if (atmist.systolicBP !== null) {
    parts.push(`Systolic BP ${atmist.systolicBP}`);
  } else if (atmist.heartRate !== null) {
    parts.push(`Pulse ${atmist.heartRate}`);
  }
  if (shockIndex !== null) {
    parts.push(`Shock Index ${shockIndex}`);
  }
  if (atmist.spo2 !== null && shockIndex === null) {
    parts.push(`Oxygen ${atmist.spo2}`);
  }
  if (triage !== "AWAITING VITALS") {
    const spokenTriage =
      triage === "CRITICAL RED"
        ? "Critical Red"
        : triage === "URGENT YELLOW"
        ? "Urgent Yellow"
        : "Stable Green";
    parts.push(spokenTriage);
  }
  if (parts.length === 0) {
    return "Report logged. State vitals or say confirm.";
  }
  return `${parts.join(", ")}. Alert sent to ${hospitalName}. Say confirm or edit.`;
}
