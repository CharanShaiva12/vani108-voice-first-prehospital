# Vani108: Voice-First Pre-Hospital Emergency Triage and ER Handover Assistant

**Hands-Free Voice-First Pre-Hospital Triage and ER Handover for Bharat**

Repository: `vani108-voice-first-prehospital`

Vani108 is a real-time, voice-first pre-hospital triage and emergency room (ER) coordination workspace built for Karnataka's 108 ambulance network along the Mysuru to Bengaluru Expressway (NH-275). It converts live spoken ambulance reports into structured ATMIST clinical records, deterministic Shock Index triage, spoken closed-loop verification, an interactive NH-275 route map, and printable medico-legal handover sheets with zero required API keys.

## Problem Background

Inside a moving 108 ambulance, emergency medical technicians (EMTs) wear blood-stained gloves while stabilizing trauma, cardiac, or stroke patients. Manual typing on tablets is impractical during active resuscitation, and brief phone calls over highway sirens omit critical vitals. Without structured pre-arrival data, receiving ERs lose 10 to 15 Golden Hour minutes scrambling to prepare trauma bays, cross-match blood, and page specialists.

## Implemented Features

1. **Dispatch Setup Bar (15 Ambulances, 15 Hospitals, 4 Corridors)**:
   - **15 Karnataka 108 Ambulances**: `KA-09-G-1081` through `KA-09-G-1095` across Mysuru City, Kuvempunagar, Bogadi Ring Road, Srirangapatna Toll, Pandavapura Cross, Mandya Central, Maddur Bypass, Nidaghatta, Channapatna, Ramanagara Town, Bidadi Industrial Zone, Kengeri Junction, Rajarajeshwari Nagar, Mysuru South, and Hinkal Flyover.
   - **15 Receiving Hospitals along NH-275**: Including JSS Hospital Mysuru, Apollo BGS Hospitals, Manipal Hospital, K.R. Hospital, Narayana Multispeciality, Cauvery Heart, Srirangapatna Taluk GH, MIMS District Hospital Mandya, Sanjo Hospital, Maddur Taluk GH, B.J.L. Hospital Channapatna, Ramanagara District Hospital, BGS Jeev Bidadi, Rajarajeswari Medical College Bengaluru, and BGS Gleneagles Global Hospital Kengeri.
   - **4 Highway Corridors**: Mysuru to Srirangapatna (Km 0 to 18), Mandya to Maddur (Km 40 to 65), Channapatna to Ramanagara (Km 75 to 98), and Bidadi to Kengeri Approach (Km 105 to 128), with automatic hands-free switching when town names are spoken.
2. **Interactive Live NH-275 Corridor Map**:
   - Plots the NH-275 expressway waypoints, active ambulance unit pin (`KA-09-G-XXXX`), destination hospital pin, live distance in km, ticking ETA countdown (`MM:SS`), and alternate diversion hospital pins when `ER Full: Divert` is triggered.
3. **Real-Time Voice Capture and Flexible Clinical NLP Parser**:
   - Uses `window.SpeechRecognition || window.webkitSpeechRecognition` (`continuous = true`, `interimResults = true`) across `en-IN`, `hi-IN`, `kn-IN`, and `ta-IN`, with automatic `onend` restart and feedback-safe microphone pause during `window.speechSynthesis` read-back.
   - Parses full and partial phrases, including paired BP (`"BP 80 by 50"`, `"BP 120 over 80"`) and single-value systolic BP (`"BP on 80"`, `"BP 80"` rendered as `80 / -- mmHg`), pulse, SpO2, age/gender, wound sites, treatments, spoken locations, and 10-digit phone numbers.
4. **Deterministic Shock Index Triage and ER Prep Checklist**:
   - Computes `Shock Index = (heartRate / systolicBP).toFixed(2)` and classifies `CRITICAL RED`, `URGENT YELLOW`, or `STABLE GREEN`, dynamically generating STAT/URGENT ER preparation tasks.
5. **Two-Way ER Controls, Offline SMS, and Handover Export**:
   - Opens in a clean Standby state (`Ready for live voice report`) with zero fake data.
   - `Bay Ready` and `ER Full: Divert` activate once a live report exists and speak instructions aloud to the EMT.
   - 4G Dead-Zone Offline SMS Fallback compresses the active record under 160 characters (`VANI108|KA-09-G-XXXX|...`).
   - **Export Handover Summary** downloads a formatted `.txt` medico-legal report and opens a print-ready sheet including patient phone (`+91`), optional 14-digit ABHA Health ID consent, vitals, Shock Index, wounds, treatments, and timeline.

## Quick Start (Zero-Secret Startup)

### Local Development (`npm run dev`)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No `.env` file or API keys are required.

### Docker (`docker compose up`)

```bash
docker compose up --build
```

Starts the `vani108` web service on `http://localhost:3000` with zero required environment variables.

## Current Limitations

- **Browser Web Speech API Compatibility**: Live `SpeechRecognition` requires Chromium-based browsers (Google Chrome or Microsoft Edge); Firefox and Safari lack full `SpeechRecognition` support.
- **High-Decibel Siren Interference**: Unshielded microphones inside loud ambulance cabins can experience reduced transcription accuracy without noise-canceling headsets.
- **Rule-Based NLP Scope**: Deterministic regex parsing guarantees zero hallucination in vitals and triage math, but uncommon phrasing outside supported patterns requires a voice edit or manual transcript entry.
- **Simulated Telecom SMS Transport**: In zero-secret mode, the under-160-character SMS packet is logged locally rather than dispatched via a live carrier DLT gateway.

## Future Enhancements

- **On-Device Sarvam AI / Whisper Indic Speech Models**: Noise-robust offline ASR tuned for Kannada, Hindi, Tamil, and Indian English code-mixed clinical speech.
- **Live ABDM / ABHA API Integration**: Real-time 14-digit ABHA verification and signed NHA digital consent artifacts.
- **WebSocket Multi-Device Ambulance-to-ER Sync**: Cross-network synchronization between ambulance tablets and hospital casualty desks.
- **GPS Telemetry Integration with Karnataka 108 CAD**: Live kilometer-marker tracking and traffic-adjusted ETA updates along NH-275.

## Pitch Deck

Regenerate the 8-slide selectable-text PDF at [`docs/Vani108_Pitch_Deck.pdf`](docs/Vani108_Pitch_Deck.pdf):

```bash
npm run generate-deck
```
