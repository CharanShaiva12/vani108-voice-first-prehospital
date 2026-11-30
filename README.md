# Vani108 Voice Assistant

**Hands-Free Voice-First Pre-Hospital Triage and ER Handover for Bharat**

Repository: `vani108-voice-assistant`

Vani108 Voice Assistant is a real-time, voice-first pre-hospital triage and emergency room (ER) coordination workspace built for India's 108 ambulance network along the Mysuru to Bengaluru Expressway (NH-275). It converts live spoken ambulance reports into structured ATMIST clinical records, deterministic Shock Index triage, spoken closed-loop verification, and live ER pre-arrival preparation checklists with zero required API keys.

## Problem Background

Inside a moving 108 ambulance, emergency medical technicians (EMTs) wear blood-stained gloves while stabilizing trauma, cardiac, or stroke patients. Manual typing on tablets is impractical during active resuscitation, and brief phone calls over highway sirens omit critical vitals. Without structured pre-arrival data, receiving ERs lose 10 to 15 Golden Hour minutes after arrival scrambling to prepare trauma bays, cross-match blood, and page specialists. Along rural and highway stretches, 4G dead zones further disrupt digital handovers.

## How Vani108 Works Step by Step

1. **Corridor and Accident Zone Selection (NH-275)**: The EMT selects an active Mysuru to Bengaluru (NH-275) corridor stretch, or speaks a town name (such as *"near Mandya"*, *"Channapatna"*, *"Srirangapatna"*, or *"Bidadi"*) to auto-switch the primary receiving hospital and alternate diversion hospitals.
2. **Real-Time Voice Capture**: Clicking **Start Live Voice Capture** requests microphone access via `navigator.mediaDevices.getUserMedia({ audio: true })`, displays a live audio level indicator, and streams real-time interim and final transcripts using `window.SpeechRecognition || window.webkitSpeechRecognition` (`continuous = true`, `interimResults = true`) across Indian English (`en-IN`), Hindi (`hi-IN`), Kannada (`kn-IN`), and Tamil (`ta-IN`).
3. **Deterministic ATMIST Clinical Parser**: Spoken transcripts are parsed deterministically into `age`, `gender`, `incidentLocation`, `mechanism`, `systolicBP`, `diastolicBP`, `heartRate`, `spo2`, `injuries[]`, and `treatments[]`. Unmentioned fields remain `null` (`Not reported`) and are never invented.
4. **Shock Index Triage Engine**: Computes `Shock Index = (heartRate / systolicBP).toFixed(2)` and classifies:
   - `CRITICAL RED`: Shock Index > 1.0, systolicBP < 90, or SpO2 < 90
   - `URGENT YELLOW`: Shock Index >= 0.8, systolicBP < 100, or SpO2 < 94
   - `STABLE GREEN`: Otherwise
5. **Closed-Loop Audio Read-Back (Feedback-Safe)**: `window.speechSynthesis` speaks a concise confirmation under 4 seconds while temporarily pausing `SpeechRecognition`, then resumes microphone listening automatically inside `utterance.onend`.
6. **4G Dead-Zone Offline SMS Compression**: When toggled ON, compresses the active patient record into an under-160-character SMS packet (`VANI108|KA09-G-108|...`) and logs the transmission packet.
7. **Two-Way ER Pre-Arrival Board and Export**: Syncs live across open browser tabs via `BroadcastChannel`. Once a live report exists, the receiving ER can click **Bay Ready** or **ER Full: Divert** (selecting from real NH-275 alternate hospitals) to trigger spoken instructions in the EMT console, and export a printable and downloadable Medico-Legal Handover Summary with optional 14-digit ABHA consent.

## Implemented Features

- **Genuine Standby Startup**: Opens in a clean Standby state (`Ready for live EMT voice report`) with zero pre-populated mock patients, vitals, or fake alerts.
- **Live Two-Way Voice Loop**: Continuous `SpeechRecognition` with automatic `onend` restart, live audio level bars, interim transcript display, feedback-loop prevention during `speechSynthesis`, and a clearly labeled **Manual Transcript Entry** fallback for mic-less environments.
- **NH-275 Mysuru to Bengaluru Corridor Routing**:
  - Corridor 1 (Km 0 to 18): `JSS Hospital, Ramanuja Road, Mysuru` (divert: `Apollo BGS Hospitals, Kuvempunagar, Mysuru (4.2 km)`, `Manipal Hospital, Hebbal Ring Road, Mysuru (6.8 km)`)
  - Corridor 2 (Km 40 to 65): `MIMS District Hospital, Mandya` (divert: `Sanjo Hospital, NH-275 Ummadahalli, Mandya (3.5 km)`, `JSS Hospital, Mysuru (42 km)`)
  - Corridor 3 (Km 75 to 98): `Ramanagara District Hospital, NH-275` (divert: `B.J.L. Hospital and Trauma Centre, Channapatna (4.8 km)`, `Rajarajeswari Medical College and Hospital, Bengaluru (34 km)`)
  - Corridor 4 (Km 105 to 128): `Rajarajeswari Medical College and Hospital, Mysore Road, Bengaluru` (divert: `BGS Gleneagles Global Hospital, Kengeri, Bengaluru (5.4 km)`, `BGS Jeev Multi Specialty Hospital, NH-275 Bidadi (6.1 km)`)
- **Responsive Split, EMT Ambulance, and Hospital ER Views**: Mobile-ready layout with zero horizontal overflow, `/privacy`, `/terms`, and custom `404` routes.

## System Architecture and Quick Start

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, inline SVGs.
- **State and Sync**: Deterministic client-side clinical parser + `BroadcastChannel` multi-tab sync.
- **Zero-Secret Startup**: Runs with zero `.env` file or API keys.

### Option 1: Local Development (`npm run dev`)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Option 2: Docker (`docker compose up`)

```bash
docker compose up --build
```

The `vani108` service runs on `http://localhost:3000` with zero required environment variables.

### Optional Environment Variables (`.env.example`)

| Variable | Purpose | Required | Default When Unset |
| --- | --- | --- | --- |
| `OPENAI_API_KEY` | Optional cloud Whisper ASR | No | Browser Web Speech API |
| `SARVAM_API_KEY` | Optional Indic cloud ASR | No | Browser Web Speech API |
| `TWILIO_ACCOUNT_SID` | Optional carrier SMS gateway | No | Simulated SMS packet logger |
| `TWILIO_AUTH_TOKEN` | Optional carrier SMS auth | No | Simulated SMS packet logger |

## Current Limitations

- **Browser Web Speech API Compatibility**: Live `SpeechRecognition` requires Chromium-based browsers (Google Chrome or Microsoft Edge) with internet access to the browser's speech service; Firefox and Safari do not fully support `SpeechRecognition` in all environments.
- **High-Decibel Siren Interference**: Unshielded device microphones inside loud ambulance cabins can suffer word-error-rate degradation without noise-canceling headsets.
- **Rule-Based NLP Scope**: Deterministic regex extraction guarantees zero hallucination in vitals and triage math, but unrecognized phrasing outside supported clinical patterns requires a voice edit or manual transcript entry.
- **Simulated Telecom SMS Transport**: In zero-secret mode, the under-160-character SMS packet is generated and logged locally rather than dispatched over a live carrier DLT gateway.

## Future Enhancements

- **On-Device Sarvam AI / Whisper Indic Speech Models**: Offline-capable, noise-robust ASR tuned for Kannada, Hindi, Tamil, and Indian English code-mixed medical speech.
- **Live ABDM / ABHA API Integration**: Verified 14-digit ABHA lookup and signed digital consent artifacts compliant with National Health Authority (NHA) standards.
- **WebSocket Multi-Device Ambulance-to-ER Sync**: Real-time cross-network telemetry between ambulance tablets and hospital casualty dashboards.
- **GPS Telemetry Integration with Karnataka 108 CAD**: Automatic kilometer-marker tracking and live traffic-adjusted ETA updates along NH-275.

## Pitch Deck

The 8-slide pitch deck with selectable text is at [`docs/Vani108_Pitch_Deck.pdf`](docs/Vani108_Pitch_Deck.pdf). Regenerate with:

```bash
npm run generate-deck
```
