import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

const outDir = path.join(process.cwd(), "docs");
const outFile = path.join(outDir, "Vani108_Pitch_Deck.pdf");

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const PAGE_W = 842;
const PAGE_H = 474;
const MARGIN = 48;

const COLORS = {
  bg: "#F8F7F4",
  card: "#FFFFFF",
  mutedBg: "#F1EFEA",
  ink: "#18181B",
  muted: "#52525B",
  border: "#E4E1DA",
  accent: "#0F4C5C",
  red: "#B91C1C",
  amber: "#B45309",
  green: "#15803D",
};

const doc = new PDFDocument({
  size: [PAGE_W, PAGE_H],
  margin: 0,
  info: {
    Title: "Vani108 Voice Assistant: Hands-Free Pre-Hospital Triage and ER Handover",
    Author: "Vani108 Team",
    Subject: "Build for Bharat Hackathon Pitch Deck",
  },
});

const stream = fs.createWriteStream(outFile);
doc.pipe(stream);

function drawSlideChrome(slideNum, totalSlides, kicker, title) {
  doc.rect(0, 0, PAGE_W, PAGE_H).fill(COLORS.bg);
  doc.rect(0, 0, PAGE_W, 5).fill(COLORS.accent);

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(COLORS.accent)
    .text(kicker.toUpperCase(), MARGIN, 26, { characterSpacing: 1.2 });

  doc
    .font("Helvetica-Bold")
    .fontSize(22)
    .fillColor(COLORS.ink)
    .text(title, MARGIN, 44, { width: PAGE_W - MARGIN * 2 });

  doc
    .moveTo(MARGIN, PAGE_H - 34)
    .lineTo(PAGE_W - MARGIN, PAGE_H - 34)
    .strokeColor(COLORS.border)
    .lineWidth(1)
    .stroke();

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(COLORS.muted)
    .text(
      "Vani108 Voice Assistant | vani108-voice-assistant | Healthcare Access",
      MARGIN,
      PAGE_H - 24
    );

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(COLORS.muted)
    .text(`Slide ${slideNum} of ${totalSlides}`, PAGE_W - MARGIN - 80, PAGE_H - 24, {
      width: 80,
      align: "right",
    });
}

function drawCard(x, y, w, h, title, bodyLines, accentColor = COLORS.accent) {
  doc.rect(x, y, w, h).fillAndStroke(COLORS.card, COLORS.border);
  doc.rect(x, y, 4, h).fill(accentColor);

  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor(COLORS.ink)
    .text(title, x + 16, y + 14, { width: w - 28 });

  let cursorY = y + 36;
  for (const line of bodyLines) {
    doc
      .font("Helvetica")
      .fontSize(10.5)
      .fillColor(COLORS.muted)
      .text(line, x + 16, cursorY, { width: w - 28, lineGap: 3 });
    cursorY = doc.y + 6;
  }
}

// SLIDE 1: Title and Vision
doc.rect(0, 0, PAGE_W, PAGE_H).fill(COLORS.bg);
doc.rect(0, 0, PAGE_W, 8).fill(COLORS.accent);
doc
  .font("Helvetica-Bold")
  .fontSize(11)
  .fillColor(COLORS.accent)
  .text("SCALER AND WISPR FLOW | BUILD FOR BHARAT HACKATHON", MARGIN, 64, {
    characterSpacing: 1.2,
  });

doc
  .font("Helvetica-Bold")
  .fontSize(36)
  .fillColor(COLORS.ink)
  .text("Vani108 Voice Assistant", MARGIN, 96);

doc
  .font("Helvetica-Bold")
  .fontSize(20)
  .fillColor(COLORS.ink)
  .text(
    "Hands-Free Voice-First Pre-Hospital Triage and ER Handover for Bharat",
    MARGIN,
    148,
    { width: PAGE_W - MARGIN * 2 }
  );

doc
  .font("Helvetica")
  .fontSize(13)
  .fillColor(COLORS.muted)
  .text(
    "Converting real-time 108 ambulance voice reports along the NH-275 Mysuru to Bengaluru corridor into deterministic ATMIST vitals, Shock Index triage, 4-second spoken verification, and live ER pre-arrival readiness.",
    MARGIN,
    212,
    { width: PAGE_W - MARGIN * 2, lineGap: 4 }
  );

doc.rect(MARGIN, 300, PAGE_W - MARGIN * 2, 86).fillAndStroke(COLORS.card, COLORS.border);
doc
  .font("Helvetica-Bold")
  .fontSize(11)
  .fillColor(COLORS.accent)
  .text("ZERO-SECRET REAL-TIME VOICE ARCHITECTURE", MARGIN + 18, 316);
doc
  .font("Helvetica")
  .fontSize(10.5)
  .fillColor(COLORS.ink)
  .text(
    "Starts in clean Standby mode with zero fake data. Uses live SpeechRecognition, feedback-safe SpeechSynthesis read-back, NH-275 corridor hospital routing, and under-160-character offline SMS compression.",
    MARGIN + 18,
    336,
    { width: PAGE_W - MARGIN * 2 - 36, lineGap: 3 }
  );

doc
  .font("Helvetica")
  .fontSize(9.5)
  .fillColor(COLORS.muted)
  .text(
    "Repository: vani108-voice-assistant | Theme: Healthcare Access | 2026 | charanshaiva08@gmail.com",
    MARGIN,
    PAGE_H - 36
  );

// SLIDE 2: The Problem
doc.addPage();
drawSlideChrome(
  2,
  8,
  "01 | The Problem",
  "Golden Hour Delays in India's 108 Ambulances"
);

drawCard(
  MARGIN,
  104,
  360,
  140,
  "Gloved Hands Cannot Type",
  [
    "Inside a moving 108 ambulance, EMTs wear blood-stained gloves while stabilizing trauma, cardiac, or stroke patients.",
    "Manual tablet forms go unused because typing is physically impossible during active resuscitation.",
  ],
  COLORS.red
);

drawCard(
  MARGIN + 386,
  104,
  360,
  140,
  "Noisy Siren Phone Calls Fail",
  [
    "EMTs rely on brief voice calls over highway noise and sirens to alert district ERs.",
    "Critical vitals are misheard or omitted, leaving receiving hospitals unprepared when the ambulance arrives.",
  ],
  COLORS.red
);

drawCard(
  MARGIN,
  262,
  746,
  130,
  "10 to 15 Critical ER Minutes Lost on Arrival",
  [
    "Without pre-arrival ATMIST data, ER teams waste 10 to 15 Golden Hour minutes scrambling to clear Trauma Bays, cross-match O-negative blood, page Orthopedics or Vascular Surgery, or activate Cath Lab / Stroke CT workflows.",
    "4G dead zones along highway corridors further cut off digital handover updates right when the patient is deteriorating.",
  ],
  COLORS.amber
);

// SLIDE 3: The Solution (Real-Time Voice Workflow)
doc.addPage();
drawSlideChrome(
  3,
  8,
  "02 | The Solution",
  "Closed-Loop Real-Time Voice Workflow in Under 4 Seconds"
);

const stepW = 172;
const stepGap = 19;
const steps = [
  {
    num: "STEP 1",
    title: "Live Mic Capture",
    body: "Continuous SpeechRecognition with live audio level bars in en-IN, hi-IN, kn-IN, and ta-IN.",
    color: COLORS.accent,
  },
  {
    num: "STEP 2",
    title: "Deterministic Parse",
    body: "Extracts ATMIST fields (BP, HR, SpO2, location, mechanism) and computes exact Shock Index.",
    color: COLORS.accent,
  },
  {
    num: "STEP 3",
    title: "Feedback-Safe TTS",
    body: "Pauses mic while SpeechSynthesis reads back summary in under 4s, then resumes automatically.",
    color: COLORS.green,
  },
  {
    num: "STEP 4",
    title: "NH-275 ER + SMS",
    body: "Populates corridor ER checklist live, or compresses into <160-char offline SMS packet.",
    color: COLORS.amber,
  },
];

steps.forEach((s, i) => {
  const x = MARGIN + i * (stepW + stepGap);
  doc.rect(x, 108, stepW, 200).fillAndStroke(COLORS.card, COLORS.border);
  doc.rect(x, 108, stepW, 4).fill(s.color);
  doc
    .font("Helvetica-Bold")
    .fontSize(9.5)
    .fillColor(s.color)
    .text(s.num, x + 14, 124);
  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor(COLORS.ink)
    .text(s.title, x + 14, 144, { width: stepW - 28 });
  doc
    .font("Helvetica")
    .fontSize(10.5)
    .fillColor(COLORS.muted)
    .text(s.body, x + 14, 174, { width: stepW - 28, lineGap: 3 });
});

drawCard(
  MARGIN,
  326,
  PAGE_W - MARGIN * 2,
  86,
  "Corridor-Aware Two-Way ER Response",
  [
    "Speaking a town name ('near Mandya', 'Channapatna', 'Bidadi') auto-switches the NH-275 corridor. ER teams click Bay Ready or ER Full: Divert to route the ambulance to real alternate hospitals along that stretch.",
  ],
  COLORS.accent
);

// SLIDE 4: NH-275 Corridor and Hospital Routing
doc.addPage();
drawSlideChrome(
  4,
  8,
  "03 | NH-275 Corridor Routing",
  "Mysuru to Bengaluru Expressway (NH-275) Hospital Network"
);

const corridors = [
  {
    title: "Corridor 1: Mysuru to Srirangapatna (Km 0 to 18)",
    lines: [
      "Primary ER: JSS Hospital, Ramanuja Road, Mysuru (7 min ETA)",
      "Divert: Apollo BGS Hospitals (4.2 km), Manipal Hospital (6.8 km)",
    ],
  },
  {
    title: "Corridor 2: Mandya to Maddur (Km 40 to 65)",
    lines: [
      "Primary ER: MIMS District Hospital, Mandya (8 min ETA)",
      "Divert: Sanjo Hospital Ummadahalli (3.5 km), JSS Hospital Mysuru (42 km)",
    ],
  },
  {
    title: "Corridor 3: Channapatna to Ramanagara (Km 75 to 98)",
    lines: [
      "Primary ER: Ramanagara District Hospital, NH-275 (9 min ETA)",
      "Divert: B.J.L. Hospital Channapatna (4.8 km), Rajarajeswari Medical College (34 km)",
    ],
  },
  {
    title: "Corridor 4: Bidadi to Kengeri Approach (Km 105 to 128)",
    lines: [
      "Primary ER: Rajarajeswari Medical College, Mysore Road (8 min ETA)",
      "Divert: BGS Gleneagles Kengeri (5.4 km), BGS Jeev Bidadi (6.1 km)",
    ],
  },
];

corridors.forEach((c, i) => {
  const col = i % 2;
  const row = Math.floor(i / 2);
  const x = MARGIN + col * 386;
  const y = 108 + row * 148;
  drawCard(x, y, 360, 130, c.title, c.lines, COLORS.accent);
});

// SLIDE 5: Addressable Market (TAM / SAM / SOM)
doc.addPage();
drawSlideChrome(
  5,
  8,
  "04 | Market Opportunity",
  "Addressable Market Across Bharat's Emergency Network"
);

const mktW = 236;
const mktGap = 19;
const markets = [
  {
    tag: "TAM | Total Addressable Market",
    metric: "70,000+ Facilities",
    detail:
      "All 11,000+ public 108 ambulances across 35 states and UTs, 30,000+ private ambulances, and 70,000+ emergency and trauma care facilities.",
    color: COLORS.accent,
  },
  {
    tag: "SAM | Serviceable Addressable",
    metric: "11,000+ 108 Fleet",
    detail:
      "State-run 108 PPP ambulance fleets (EMRI Green Health Services, Ziqitza Health Care) and linked district hospital casualty departments.",
    color: COLORS.green,
  },
  {
    tag: "SOM | Initial Obtainable Market",
    metric: "NH-275 Corridor",
    detail:
      "High-frequency highway trauma corridors starting with 25 ambulances and 4 primary trauma ERs along Mysuru to Bengaluru NH-275.",
    color: COLORS.amber,
  },
];

markets.forEach((m, i) => {
  const x = MARGIN + i * (mktW + mktGap);
  doc.rect(x, 110, mktW, 270).fillAndStroke(COLORS.card, COLORS.border);
  doc.rect(x, 110, mktW, 5).fill(m.color);
  doc
    .font("Helvetica-Bold")
    .fontSize(9.5)
    .fillColor(m.color)
    .text(m.tag, x + 16, 128, { width: mktW - 32 });
  doc
    .font("Helvetica-Bold")
    .fontSize(20)
    .fillColor(COLORS.ink)
    .text(m.metric, x + 16, 152, { width: mktW - 32 });
  doc
    .font("Helvetica")
    .fontSize(10.5)
    .fillColor(COLORS.muted)
    .text(m.detail, x + 16, 196, { width: mktW - 32, lineGap: 4 });
});

// SLIDE 6: System Architecture and Clinical Guardrails
doc.addPage();
drawSlideChrome(
  6,
  8,
  "05 | Architecture and Guardrails",
  "Zero-Fake-Data Design with Deterministic Clinical Math"
);

drawCard(
  MARGIN,
  104,
  236,
  278,
  "Clean Standby Startup",
  [
    "Zero mock patients, zero fake vitals, and zero pre-triggered alerts on load.",
    "ER Bay Ready, Divert, and Export controls activate only after real EMT voice or manual input arrives.",
    "Unmentioned ATMIST fields remain 'Not reported'.",
  ],
  COLORS.accent
);

drawCard(
  MARGIN + 255,
  104,
  236,
  278,
  "Zero-Hallucination Math",
  [
    "No LLM guesses clinical triage or invents missing vitals.",
    "Shock Index = HR / SBP is computed deterministically.",
    "Red (>1.0, SBP<90, SpO2<90), Yellow (>=0.8, SBP<100, SpO2<94), Green otherwise.",
  ],
  COLORS.red
);

drawCard(
  MARGIN + 510,
  104,
  236,
  278,
  "Offline SMS and Export",
  [
    "4G dead-zone toggle compresses active record into <160-character SMS packet.",
    "BroadcastChannel syncs EMT and ER tabs live.",
    "One-click Medico-Legal Handover Summary export with optional 14-digit ABHA consent.",
  ],
  COLORS.amber
);

// SLIDE 7: Dependencies, Risks and Current Limitations
doc.addPage();
drawSlideChrome(
  7,
  8,
  "06 | Risks and Current Limitations",
  "Third-Party Dependencies, Cost, and Known Prototype Limits"
);

const tableX = MARGIN;
const tableY = 106;
const colWidths = [165, 195, 185, 201];
const headers = ["Component / Area", "Role and Unit Cost", "Key Risk / Limitation", "Vani108 Mitigation"];

let curX = tableX;
doc.rect(tableX, tableY, colWidths.reduce((a, b) => a + b, 0), 30).fill(COLORS.accent);
headers.forEach((h, i) => {
  doc
    .font("Helvetica-Bold")
    .fontSize(9.5)
    .fillColor("#FFFFFF")
    .text(h, curX + 10, tableY + 9, { width: colWidths[i] - 20 });
  curX += colWidths[i];
});

const rows = [
  [
    "Web Speech API / Whisper / Sarvam AI",
    "Built-in browser ASR (Free, Rs 0). Optional cloud ASR for noisy cabins.",
    "Requires Chrome/Edge; siren noise can affect unshielded mics.",
    "Auto-restart onend loop, feedback-safe TTS pause, and Manual Transcript Entry fallback.",
  ],
  [
    "SMS Gateway (Twilio / MSG91)",
    "Fallback transport in 4G dead zones (~Rs 0.15 per SMS).",
    "Prototype logs <160-char packet locally without live carrier dispatch.",
    "Triggers only on 4G drop-off; ready for DLT-registered Twilio/MSG91 webhook.",
  ],
  [
    "Cloud Hosting (Vercel / Docker)",
    "Serves Next.js ER dashboard and ambulance client.",
    "Single-device BroadcastChannel sync in zero-backend prototype.",
    "Zero-secret Docker standalone build; Phase 2 adds WebSocket CAD sync.",
  ],
];

let rowY = tableY + 30;
rows.forEach((row, rIdx) => {
  const rowH = 90;
  doc
    .rect(
      tableX,
      rowY,
      colWidths.reduce((a, b) => a + b, 0),
      rowH
    )
    .fillAndStroke(rIdx % 2 === 0 ? COLORS.card : COLORS.mutedBg, COLORS.border);

  let cellX = tableX;
  row.forEach((cell, cIdx) => {
    doc
      .font(cIdx === 0 ? "Helvetica-Bold" : "Helvetica")
      .fontSize(9.5)
      .fillColor(COLORS.ink)
      .text(cell, cellX + 10, rowY + 12, {
        width: colWidths[cIdx] - 20,
        lineGap: 2.5,
      });
    cellX += colWidths[cIdx];
  });
  rowY += rowH;
});

// SLIDE 8: Go-To-Market and Launch Plan
doc.addPage();
drawSlideChrome(
  8,
  8,
  "07 | Go-To-Market and Future Roadmap",
  "Phased Rollout from NH-275 Corridor to Nationwide 108"
);

const phases = [
  {
    phase: "PHASE 1 | DAYS 1 TO 30",
    title: "NH-275 Mysuru to Bengaluru Highway Pilot",
    bullets: [
      "Deploy across 25 active 108 ambulances and the 4 primary NH-275 hospitals (JSS Mysuru, MIMS Mandya, Ramanagara District, Rajarajeswari Bengaluru).",
      "Measure door-to-bay preparation time, ASR edit rate, and offline SMS packet reliability.",
    ],
    color: COLORS.accent,
  },
  {
    phase: "PHASE 2 | MONTHS 2 TO 6",
    title: "State NHM 108 CAD, WebSocket Sync, and ABDM ABHA",
    bullets: [
      "Integrate WebSocket multi-device sync, GPS kilometer-marker ETA with Karnataka 108 CAD, and live ABDM 14-digit ABHA consent verification.",
      "Partner with state PPP operators (EMRI Green Health Services, Ziqitza).",
    ],
    color: COLORS.green,
  },
  {
    phase: "PHASE 3 | MONTHS 6 TO 18",
    title: "On-Device Indic ASR Across 12 Indian Languages",
    bullets: [
      "Deploy noise-robust on-device Sarvam AI / Whisper Indic speech models for high-decibel ambulance cabins.",
      "Scale across 12 Indian languages and state 108 emergency command centers nationwide.",
    ],
    color: COLORS.amber,
  },
];

phases.forEach((p, i) => {
  const y = 106 + i * 102;
  doc.rect(MARGIN, y, PAGE_W - MARGIN * 2, 88).fillAndStroke(COLORS.card, COLORS.border);
  doc.rect(MARGIN, y, 5, 88).fill(p.color);
  doc
    .font("Helvetica-Bold")
    .fontSize(9.5)
    .fillColor(p.color)
    .text(p.phase, MARGIN + 18, y + 12);
  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor(COLORS.ink)
    .text(p.title, MARGIN + 18, y + 28);
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(COLORS.muted)
    .text(`${p.bullets[0]} ${p.bullets[1]}`, MARGIN + 18, y + 48, {
      width: PAGE_W - MARGIN * 2 - 36,
      lineGap: 2.5,
    });
});

doc.end();

stream.on("finish", () => {
  const stats = fs.statSync(outFile);
  console.log(`Generated ${outFile} (${(stats.size / 1024).toFixed(1)} KB)`);
});
