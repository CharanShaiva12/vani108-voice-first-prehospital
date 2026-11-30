import { AtmistData } from "./types";

export interface ParseResult {
  atmist: AtmistData;
  command: "confirm" | "update";
  changedFields: string[];
}

const MECHANISM_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /highway\s+bike\s+(?:crash|accident)|bike\s+crash\s+highway/i, label: "Highway Bike Crash" },
  { pattern: /bike\s+(?:crash|accident)|motorcycle\s+(?:crash|accident)|two[\s-]?wheeler/i, label: "Two-Wheeler Road Traffic Accident" },
  { pattern: /road\s+traffic\s+accident|\brta\b|car\s+crash|highway\s+crash/i, label: "Road Traffic Accident" },
  { pattern: /chest\s+pain|\bstemi\b|heart\s+attack|myocardial/i, label: "Suspected Acute Coronary Syndrome / STEMI" },
  { pattern: /\bstroke\b|brain\s+attack|paralysis|cerebrovascular/i, label: "Suspected Acute Stroke" },
  { pattern: /fall\s+from\s+height|fell\s+from/i, label: "Fall from Height" },
  { pattern: /snake\s*bite/i, label: "Snake Bite Envenomation" },
  { pattern: /electric\s*shock|electrocution/i, label: "Electrical Injury" },
  { pattern: /burn\s*injury|burns/i, label: "Thermal Burns" },
];

const LOCATION_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /(?:near|at|in|around|stretch)\s+srirangapatna(?:\s+bypass|\s+toll)?/i, label: "Near Srirangapatna (NH-275)" },
  { pattern: /\bsrirangapatna(?:\s+bypass|\s+toll)?\b/i, label: "Srirangapatna (NH-275)" },
  { pattern: /(?:near|at|in|around|stretch)\s+mandya/i, label: "Near Mandya (NH-275)" },
  { pattern: /\bmandya\b/i, label: "Mandya (NH-275)" },
  { pattern: /(?:near|at|in|around|stretch)\s+maddur(?:\s+bypass)?/i, label: "Near Maddur (NH-275)" },
  { pattern: /\bmaddur(?:\s+bypass)?\b/i, label: "Maddur (NH-275)" },
  { pattern: /(?:near|at|in|around|stretch)\s+channapatna/i, label: "Near Channapatna (NH-275)" },
  { pattern: /\bchannapatna\b/i, label: "Channapatna (NH-275)" },
  { pattern: /(?:near|at|in|around|stretch)\s+ramanagara(?:m)?/i, label: "Near Ramanagara (NH-275)" },
  { pattern: /\bramanagara(?:m)?\b/i, label: "Ramanagara (NH-275)" },
  { pattern: /(?:near|at|in|around|stretch)\s+bidadi(?:\s+cross)?/i, label: "Near Bidadi (NH-275)" },
  { pattern: /\bbidadi(?:\s+cross)?\b/i, label: "Bidadi (NH-275)" },
  { pattern: /(?:near|at|in|around|stretch)\s+kengeri/i, label: "Near Kengeri (NH-275)" },
  { pattern: /\bkengeri\b/i, label: "Kengeri (NH-275)" },
  { pattern: /(?:near|at|in|around|stretch)\s+(?:mysuru|mysore)/i, label: "Near Mysuru (NH-275)" },
  { pattern: /(?:near|at|in|around|stretch)\s+(?:bengaluru|bangalore)/i, label: "Near Bengaluru Approach (NH-275)" },
];

const INJURY_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /deep\s+right\s+thigh\s+cut|right\s+thigh\s+(?:cut|laceration|wound|bleed)/i, label: "Deep right thigh laceration" },
  { pattern: /left\s+thigh\s+(?:cut|laceration|wound|fracture)/i, label: "Left thigh trauma" },
  { pattern: /femur\s+fracture|broken\s+leg|leg\s+fracture/i, label: "Suspected femur fracture" },
  { pattern: /head\s+injury|scalp\s+laceration|loss\s+of\s+consciousness|\bloc\b/i, label: "Head injury" },
  { pattern: /severe\s+bleeding|active\s+bleeding|heavy\s+bleeding|hemorrhage|bleeding/i, label: "Active hemorrhage" },
  { pattern: /crushing\s+chest\s+pain|central\s+chest\s+pain|chest\s+pain/i, label: "Central chest pain" },
  { pattern: /radiating\s+(?:to\s+)?left\s+arm|left\s+arm\s+pain/i, label: "Pain radiating to left arm" },
  { pattern: /diaphoresis|heavy\s+sweating|profuse\s+sweating|sweating/i, label: "Diaphoresis (sweating)" },
  { pattern: /left[\s-]?sided\s+weakness|left\s+arm\s+weakness|hemiparesis/i, label: "Left-sided motor weakness" },
  { pattern: /right[\s-]?sided\s+weakness|right\s+arm\s+weakness/i, label: "Right-sided motor weakness" },
  { pattern: /slurred\s+speech|aphasia|difficulty\s+speaking/i, label: "Slurred speech" },
  { pattern: /facial\s+droop|mouth\s+deviation/i, label: "Facial droop" },
  { pattern: /shortness\s+of\s+breath|breathlessness|dyspnea/i, label: "Shortness of breath" },
];

const TREATMENT_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /tourniquet\s+(?:on|applied|placed)|tourniquet/i, label: "Tourniquet applied" },
  { pattern: /500\s*ml\s+(?:normal\s+)?saline(?:\s+started)?|saline\s+started|ns\s+started/i, label: "500ml Normal Saline IV started" },
  { pattern: /iv\s+(?:fluid|fluids|cannula|line)\s*(?:started|secured|on)?/i, label: "IV access and fluids started" },
  { pattern: /high[\s-]?flow\s+oxygen|oxygen\s+(?:started|mask|on)|o2\s+started/i, label: "Oxygen therapy started" },
  { pattern: /aspirin\s*(?:300\s*mg|325\s*mg)?(?:\s+given|\s+chewed)?/i, label: "Aspirin 300mg administered" },
  { pattern: /clopidogrel|ecosprin|loading\s+dose/i, label: "Antiplatelet loading dose given" },
  { pattern: /nitroglycerin|sorbitrate|ntg/i, label: "Sublingual nitrate given" },
  { pattern: /splint\s+(?:applied|on)|splinting/i, label: "Limb splint applied" },
  { pattern: /cervical\s+collar|c[\s-]?collar/i, label: "Cervical collar immobilized" },
  { pattern: /\bcpr\b|chest\s+compressions/i, label: "CPR initiated" },
  { pattern: /dressing\s+(?:done|applied)|pressure\s+bandage/i, label: "Pressure dressing applied" },
];

export function createEmptyAtmist(): AtmistData {
  return {
    age: null,
    gender: null,
    incidentLocation: null,
    mechanism: null,
    systolicBP: null,
    diastolicBP: null,
    heartRate: null,
    spo2: null,
    injuries: [],
    treatments: [],
    patientPhone: null,
  };
}

function addUnique(list: string[], value: string, changedFields: string[]) {
  const normalized = value.trim();
  if (!normalized) return;
  if (!list.some((item) => item.toLowerCase() === normalized.toLowerCase())) {
    list.push(normalized);
    if (!changedFields.includes("injuries")) {
      changedFields.push("injuries");
    }
  }
}

export function parseClinicalTranscript(
  transcript: string,
  current: AtmistData,
  replaceMode = false
): ParseResult {
  const clean = transcript.trim();
  const lower = clean.toLowerCase();

  if (/^(?:confirm|confirmed|confirm handover|ok confirm)$/i.test(lower)) {
    return {
      atmist: current,
      command: "confirm",
      changedFields: [],
    };
  }

  const next: AtmistData = replaceMode
    ? createEmptyAtmist()
    : {
        ...current,
        injuries: [...current.injuries],
        treatments: [...current.treatments],
      };

  const changedFields: string[] = [];

  // Gender & Age
  const genderMatch =
    /\b(male|man|boy|aadmi|purush)\b/i.exec(clean)
      ? "Male"
      : /\b(female|woman|girl|mahila|lady)\b/i.exec(clean)
      ? "Female"
      : null;
  if (genderMatch && next.gender !== genderMatch) {
    next.gender = genderMatch;
    changedFields.push("gender");
  }

  const agePatterns = [
    /\b(?:male|female|man|woman|boy|girl|age|aged|patient)\s+(?:is\s+|of\s+)?(\d{1,3})\b/i,
    /\b(\d{1,3})\s*(?:year(?:s)?\s*old|yr(?:s)?\s*old|yo|y\/o)\b/i,
    /\b(\d{1,3})\s*([mf])\b/i,
  ];
  for (const pat of agePatterns) {
    const m = pat.exec(clean);
    if (m) {
      const parsedAge = parseInt(m[1], 10);
      if (parsedAge > 0 && parsedAge <= 120) {
        if (next.age !== parsedAge) {
          next.age = parsedAge;
          changedFields.push("age");
        }
        if (m[2] && !next.gender) {
          next.gender = m[2].toUpperCase() === "M" ? "Male" : "Female";
          changedFields.push("gender");
        }
        break;
      }
    }
  }

  // Incident Location
  for (const loc of LOCATION_PATTERNS) {
    if (loc.pattern.test(clean)) {
      if (next.incidentLocation !== loc.label) {
        next.incidentLocation = loc.label;
        changedFields.push("incidentLocation");
      }
      break;
    }
  }

  // Blood Pressure: paired ("BP 80 by 50", "BP 80/50", "BP 120 over 80", "blood pressure 140 90")
  // OR single-value ("BP on 80", "BP 80", "systolic 85")
  const pairedBpMatch =
    /(?:bp|blood\s*pressure|b\.p\.)\s*(?:is|of|on|at|:)?\s*(\d{2,3})\s*(?:by|\/|over|to|-|\s)\s*(\d{2,3})\b/i.exec(
      clean
    );
  if (pairedBpMatch) {
    const sbp = parseInt(pairedBpMatch[1], 10);
    const dbp = parseInt(pairedBpMatch[2], 10);
    if (sbp >= 40 && sbp <= 260 && dbp >= 20 && dbp <= 160) {
      if (next.systolicBP !== sbp || next.diastolicBP !== dbp) {
        next.systolicBP = sbp;
        next.diastolicBP = dbp;
        changedFields.push("bp");
      }
    }
  } else {
    const singleBpMatch =
      /(?:bp|blood\s*pressure|b\.p\.|systolic)\s*(?:is|of|on|at|:)?\s*(\d{2,3})\b/i.exec(
        clean
      );
    if (singleBpMatch) {
      const sbp = parseInt(singleBpMatch[1], 10);
      if (sbp >= 40 && sbp <= 260) {
        if (next.systolicBP !== sbp) {
          next.systolicBP = sbp;
          changedFields.push("bp");
        }
      }
    }
  }

  // Heart Rate / Pulse ("pulse 128", "pulse on 120", "HR 95", "heart rate 110")
  const hrMatch =
    /(?:pulse|heart\s*rate|hr|dhadkan)\s*(?:is|of|on|at|:)?\s*(\d{2,3})\b/i.exec(
      clean
    );
  if (hrMatch) {
    const hr = parseInt(hrMatch[1], 10);
    if (hr >= 25 && hr <= 240 && next.heartRate !== hr) {
      next.heartRate = hr;
      changedFields.push("heartRate");
    }
  }

  // SpO2 / Oxygen ("oxygen 88", "SpO2 92", "O2 89", "saturation 90")
  const spo2Match =
    /(?:oxygen|spo2|sp\s*o2|o2|saturation|sat)\s*(?:is|of|on|at|:)?\s*(\d{2,3})\s*%?/i.exec(
      clean
    );
  if (spo2Match) {
    const spo2 = parseInt(spo2Match[1], 10);
    if (spo2 >= 40 && spo2 <= 100 && next.spo2 !== spo2) {
      next.spo2 = spo2;
      changedFields.push("spo2");
    }
  }

  // 10-digit Indian mobile number if spoken
  const phoneMatch = /(?:\+91[\s-]?)?([6-9]\d{9})\b/.exec(clean.replace(/\s+/g, ""));
  if (phoneMatch && next.patientPhone !== phoneMatch[1]) {
    next.patientPhone = phoneMatch[1];
    changedFields.push("patientPhone");
  }

  // Mechanism
  for (const item of MECHANISM_PATTERNS) {
    if (item.pattern.test(clean)) {
      if (next.mechanism !== item.label) {
        next.mechanism = item.label;
        changedFields.push("mechanism");
      }
      break;
    }
  }

  // Specific injury patterns
  for (const item of INJURY_PATTERNS) {
    if (item.pattern.test(clean)) {
      addUnique(next.injuries, item.label, changedFields);
    }
  }

  // Generic wound / fracture / burn site phrases (e.g., "wound on left arm", "fracture in right leg", "burns on hand")
  const genericWoundRegex =
    /\b(?:wound|cut|laceration|injury|fracture|burns?|swelling|bleeding)\s+(?:on|in|to|at|over|from)\s+(?:the\s+)?([a-z]+(?:\s+[a-z]+){0,2})/gi;
  let wm: RegExpExecArray | null;
  while ((wm = genericWoundRegex.exec(clean)) !== null) {
    const phrase = wm[0].trim();
    const formatted = phrase.charAt(0).toUpperCase() + phrase.slice(1);
    addUnique(next.injuries, formatted, changedFields);
  }

  // Treatments
  for (const item of TREATMENT_PATTERNS) {
    if (item.pattern.test(clean) && !next.treatments.includes(item.label)) {
      next.treatments.push(item.label);
      changedFields.push("treatments");
    }
  }

  return {
    atmist: next,
    command: "update",
    changedFields,
  };
}
