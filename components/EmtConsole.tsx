"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { HandoverState, VoiceLanguage } from "@/lib/types";
import {
  AMBULANCE_FLEET,
  HOSPITAL_NETWORK,
  NH275_CORRIDORS,
} from "@/lib/fleet-data";
import { MicIcon, StopIcon, VolumeIcon, CheckIcon } from "./Icons";

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [subIndex: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface EmtConsoleProps {
  state: HandoverState;
  language: VoiceLanguage;
  onLanguageChange: (lang: VoiceLanguage) => void;
  ttsMuted: boolean;
  onTtsMutedChange: (val: boolean) => void;
  isTtsSpeaking: boolean;
  lastSpokenSummary: string;
  onAmbulanceChange: (ambulanceId: string) => void;
  onHospitalChange: (hospitalId: string) => void;
  onCorridorChange: (corridorId: string) => void;
  onProcessTranscript: (
    transcript: string,
    options?: { sourceLabel?: string }
  ) => void;
  onToggleOfflineSms: (enabled: boolean) => void;
  onConfirmHandover: () => void;
  onResetHandover: () => void;
}

const LANGUAGE_OPTIONS: Array<{ value: VoiceLanguage; label: string }> = [
  { value: "en-IN", label: "Indian English (en-IN)" },
  { value: "hi-IN", label: "Hindi (hi-IN)" },
  { value: "kn-IN", label: "Kannada (kn-IN)" },
  { value: "ta-IN", label: "Tamil (ta-IN)" },
];

export function EmtConsole({
  state,
  language,
  onLanguageChange,
  ttsMuted,
  onTtsMutedChange,
  isTtsSpeaking,
  lastSpokenSummary,
  onAmbulanceChange,
  onHospitalChange,
  onCorridorChange,
  onProcessTranscript,
  onToggleOfflineSms,
  onConfirmHandover,
  onResetHandover,
}: EmtConsoleProps) {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [micStatus, setMicStatus] = useState("Ready for live voice report");
  const [micError, setMicError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState("");
  const [bars, setBars] = useState<number[]>(() => Array(20).fill(10));

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const isListeningRef = useRef(false);
  const isTtsSpeakingRef = useRef(isTtsSpeaking);
  const languageRef = useRef(language);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const stopAudioVisualizer = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setBars(Array(20).fill(10));
  }, []);

  const startAudioVisualizer = useCallback((stream: MediaStream) => {
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextCtor) return;
      const ctx = new AudioContextCtor();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateBars = () => {
        analyser.getByteFrequencyData(dataArray);
        const nextBars: number[] = [];
        for (let i = 0; i < 20; i++) {
          const val = dataArray[i % dataArray.length] ?? 0;
          nextBars.push(Math.max(10, Math.min(100, Math.round((val / 255) * 100))));
        }
        setBars(nextBars);
        rafRef.current = requestAnimationFrame(updateBars);
      };
      updateBars();
    } catch {
      // Visualizer falls back to static bars if AudioContext is restricted
    }
  }, []);

  const createAndStartRecognition = useCallback(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return false;

    const recognition = new SpeechRec();
    recognition.lang = languageRef.current;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res[0]?.transcript ?? "";
        if (res.isFinal) {
          finalChunk += text + " ";
        } else {
          interim += text;
        }
      }
      setInterimTranscript(interim.trim());
      if (finalChunk.trim()) {
        onProcessTranscript(finalChunk.trim(), { sourceLabel: "Live Mic" });
        setInterimTranscript("");
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMicError(
          "Microphone permission denied. Allow mic access in browser settings or use Manual Transcript Entry."
        );
        setMicStatus("Microphone permission denied");
        isListeningRef.current = false;
        setIsListening(false);
        stopAudioVisualizer();
      } else if (event.error === "audio-capture") {
        setMicError(
          "No active microphone detected. Connect a microphone or use Manual Transcript Entry."
        );
        setMicStatus("No microphone detected");
        isListeningRef.current = false;
        setIsListening(false);
        stopAudioVisualizer();
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        setMicError(`Voice recognition notice: ${event.error}`);
      }
    };

    recognition.onend = () => {
      if (isListeningRef.current && !isTtsSpeakingRef.current) {
        try {
          recognition.lang = languageRef.current;
          recognition.start();
        } catch {
          // Ignore rapid restart race
        }
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      return true;
    } catch {
      return false;
    }
  }, [onProcessTranscript, stopAudioVisualizer]);

  useEffect(() => {
    isTtsSpeakingRef.current = isTtsSpeaking;
    if (!isListeningRef.current) return;

    if (isTtsSpeaking) {
      setMicStatus("Audio read-back speaking (mic paused)");
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    } else {
      setMicStatus("Listening live for EMT report");
      if (recognitionRef.current) {
        try {
          recognitionRef.current.lang = languageRef.current;
          recognitionRef.current.start();
        } catch {
          // Already started
        }
      }
    }
  }, [isTtsSpeaking]);

  useEffect(() => {
    return () => {
      isListeningRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      stopAudioVisualizer();
    };
  }, [stopAudioVisualizer]);

  const stopListening = () => {
    isListeningRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript("");
    setMicStatus("Ready for live voice report");
    stopAudioVisualizer();
  };

  const startListening = async () => {
    setMicError(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicError(
        "Web Speech API is not supported in this browser. Use Google Chrome or Microsoft Edge for live voice capture, or use Manual Transcript Entry."
      );
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError(
        "Microphone capture is unavailable in this context. Use Manual Transcript Entry."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      startAudioVisualizer(stream);
    } catch {
      setMicError(
        "Microphone permission blocked or no microphone connected. Use Manual Transcript Entry."
      );
      return;
    }

    isListeningRef.current = true;
    const started = createAndStartRecognition();
    if (started) {
      setIsListening(true);
      setMicStatus("Listening live for EMT report");
    } else {
      isListeningRef.current = false;
      stopAudioVisualizer();
      setMicError("Unable to start voice recognition. Try again or use Manual Transcript Entry.");
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    onProcessTranscript(manualInput.trim(), { sourceLabel: "Manual Entry" });
    setManualInput("");
  };

  const { atmist } = state;

  const bpDisplay =
    atmist.systolicBP !== null
      ? `${atmist.systolicBP} / ${atmist.diastolicBP ?? "--"} mmHg`
      : "Not reported";

  return (
    <section
      aria-label="108 Ambulance EMT Console"
      className="bg-surface border border-borderSubtle rounded flex flex-col"
    >
      {/* Pane Header */}
      <div className="px-5 py-4 border-b border-borderSubtle flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink">
            EMT Ambulance Console
          </h2>
          <p className="text-sm text-inkMuted font-mono">{state.ambulanceId}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onTtsMutedChange(!ttsMuted)}
            className="px-3 py-1.5 text-sm font-medium border border-borderSubtle rounded bg-canvas hover:bg-surfaceMuted text-ink inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-pressed={ttsMuted}
          >
            <VolumeIcon className="w-4 h-4" />
            <span>{ttsMuted ? "Audio Muted" : "Audio On"}</span>
          </button>
          <button
            type="button"
            onClick={onResetHandover}
            className="px-3 py-1.5 text-sm font-medium border border-borderSubtle rounded bg-canvas hover:bg-surfaceMuted text-inkMuted hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Dispatch Setup Bar */}
        <div className="border border-borderSubtle rounded bg-canvas p-4 space-y-3">
          <h3 className="text-sm font-semibold text-ink">Dispatch Setup</h3>
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label
                htmlFor="ambulance-select"
                className="block text-sm font-medium text-inkMuted mb-1"
              >
                Ambulance Unit
              </label>
              <select
                id="ambulance-select"
                value={state.ambulanceId}
                onChange={(e) => onAmbulanceChange(e.target.value)}
                className="w-full text-sm border border-borderSubtle rounded bg-surface px-3 py-2 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {AMBULANCE_FLEET.map((amb) => (
                  <option key={amb.id} value={amb.id}>
                    {amb.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="corridor-select"
                className="block text-sm font-medium text-inkMuted mb-1"
              >
                Highway Corridor (NH-275)
              </label>
              <select
                id="corridor-select"
                value={state.corridorId}
                onChange={(e) => onCorridorChange(e.target.value)}
                className="w-full text-sm border border-borderSubtle rounded bg-surface px-3 py-2 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {NH275_CORRIDORS.map((corridor) => (
                  <option key={corridor.id} value={corridor.id}>
                    {corridor.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="hospital-select"
                className="block text-sm font-medium text-inkMuted mb-1"
              >
                Receiving Hospital
              </label>
              <select
                id="hospital-select"
                value={state.hospitalId}
                onChange={(e) => onHospitalChange(e.target.value)}
                className="w-full text-sm border border-borderSubtle rounded bg-surface px-3 py-2 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {HOSPITAL_NETWORK.map((hosp) => (
                  <option key={hosp.id} value={hosp.id}>
                    {hosp.name} ({hosp.careLevel}, {hosp.distanceKm} km)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Live Voice Capture */}
        <div className="border border-borderSubtle rounded bg-canvas p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              className={`px-4 py-2.5 rounded font-semibold text-sm inline-flex items-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent ${
                isListening
                  ? "bg-red-700 hover:bg-red-800 text-white"
                  : "bg-accent hover:bg-accentHover text-white"
              }`}
              aria-pressed={isListening}
            >
              {isListening ? (
                <StopIcon className="w-4 h-4" />
              ) : (
                <MicIcon className="w-4 h-4" />
              )}
              <span>
                {isListening
                  ? "Stop Live Voice Capture"
                  : "Start Live Voice Capture"}
              </span>
            </button>

            <div>
              <label htmlFor="voice-lang" className="sr-only">
                Speech recognition language
              </label>
              <select
                id="voice-lang"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as VoiceLanguage)}
                className="text-sm border border-borderSubtle rounded bg-surface px-3 py-2 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-inkMuted">
            <span>{micStatus}</span>
            <span>{isListening ? "MIC ACTIVE" : "STANDBY"}</span>
          </div>

          {/* Audio Level Bars */}
          <div
            className="h-10 border border-borderSubtle rounded bg-surface px-3 flex items-center justify-between gap-1"
            aria-label={
              isListening ? "Live microphone audio level" : "Microphone idle"
            }
          >
            {bars.map((height, idx) => (
              <span
                key={idx}
                className={`w-1.5 rounded-sm transition-all duration-75 ${
                  isListening ? "bg-accent" : "bg-borderSubtle"
                }`}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>

          {micError && (
            <p
              role="alert"
              className="text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2"
            >
              {micError}
            </p>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm text-inkMuted">
              <span className="font-medium">
                {interimTranscript ? "Live Interim Transcript" : "Captured Transcript"}
              </span>
              {state.isConfirmed && (
                <span className="inline-flex items-center gap-1 text-green-800 font-medium">
                  <CheckIcon className="w-4 h-4" />
                  Confirmed
                </span>
              )}
            </div>
            <p className="font-mono text-sm bg-surface border border-borderSubtle rounded p-3 text-ink min-h-[52px]">
              {interimTranscript
                ? interimTranscript
                : state.lastTranscript || "Ready for live voice report"}
            </p>
          </div>

          {/* Manual Transcript Entry */}
          <form onSubmit={handleManualSubmit} className="space-y-1.5">
            <label
              htmlFor="manual-transcript-input"
              className="block text-sm font-medium text-inkMuted"
            >
              Manual Transcript Entry (for environments without a microphone)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="manual-transcript-input"
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder='e.g. "male 45 near Mandya, BP 80 by 50, pulse 128, oxygen 88, deep right thigh cut"'
                className="flex-1 text-sm border border-borderSubtle rounded bg-surface px-3 py-2 text-ink placeholder:text-inkMuted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium rounded border border-borderSubtle bg-surface hover:bg-surfaceMuted text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent shrink-0"
              >
                Parse Transcript
              </button>
            </div>
          </form>
        </div>

        {/* Closed-Loop Audio Read-Back */}
        <div className="border border-borderSubtle rounded bg-surfaceMuted px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-inkMuted">
              Closed-Loop Audio Read-Back
            </p>
            <p className="text-sm text-ink mt-0.5 truncate">
              {lastSpokenSummary || "Spoken confirmation plays after live extraction."}
            </p>
          </div>
          <button
            type="button"
            onClick={onConfirmHandover}
            disabled={!state.hasActiveReport}
            className="px-3.5 py-2 text-sm font-semibold rounded bg-accent text-white hover:bg-accentHover disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent shrink-0"
          >
            Confirm Handover
          </button>
        </div>

        {/* Deterministic ATMIST Extraction */}
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-ink">
            Deterministic ATMIST Extraction
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="border border-borderSubtle rounded p-3 bg-canvas">
              <span className="block text-xs text-inkMuted">Age / Gender</span>
              <span className="font-mono font-semibold text-ink">
                {atmist.age !== null || atmist.gender !== null
                  ? `${atmist.age ?? "Not reported"} / ${atmist.gender ?? "Not reported"}`
                  : "Not reported"}
              </span>
            </div>
            <div className="border border-borderSubtle rounded p-3 bg-canvas">
              <span className="block text-xs text-inkMuted">Blood Pressure</span>
              <span className="font-mono font-semibold text-ink">{bpDisplay}</span>
            </div>
            <div className="border border-borderSubtle rounded p-3 bg-canvas">
              <span className="block text-xs text-inkMuted">Pulse / SpO2</span>
              <span className="font-mono font-semibold text-ink">
                {atmist.heartRate !== null ? `${atmist.heartRate} bpm` : "Not reported"}
                {" | "}
                {atmist.spo2 !== null ? `${atmist.spo2}%` : "Not reported"}
              </span>
            </div>
            <div className="border border-borderSubtle rounded p-3 bg-canvas">
              <span className="block text-xs text-inkMuted">Incident Location</span>
              <span
                className="font-medium text-ink truncate block"
                title={atmist.incidentLocation ?? "Not reported"}
              >
                {atmist.incidentLocation ?? "Not reported"}
              </span>
            </div>
            <div className="border border-borderSubtle rounded p-3 bg-canvas col-span-2">
              <span className="block text-xs text-inkMuted">Mechanism</span>
              <span
                className="font-medium text-ink truncate block"
                title={atmist.mechanism ?? "Not reported"}
              >
                {atmist.mechanism ?? "Not reported"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="border border-borderSubtle rounded p-3 bg-canvas space-y-1.5">
              <span className="block text-xs text-inkMuted">
                Wound / Injury Details
              </span>
              {atmist.injuries.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {atmist.injuries.map((inj) => (
                    <span
                      key={inj}
                      className="px-2 py-0.5 text-xs font-medium rounded bg-surface border border-borderSubtle text-ink"
                    >
                      {inj}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-inkMuted">Not reported</p>
              )}
            </div>

            <div className="border border-borderSubtle rounded p-3 bg-canvas space-y-1.5">
              <span className="block text-xs text-inkMuted">Treatments Given</span>
              {atmist.treatments.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {atmist.treatments.map((tr) => (
                    <span
                      key={tr}
                      className="px-2 py-0.5 text-xs font-medium rounded bg-surface border border-borderSubtle text-ink"
                    >
                      {tr}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-inkMuted">Not reported</p>
              )}
            </div>
          </div>
        </div>

        {/* 4G Dead-Zone Offline SMS Fallback */}
        <div className="border border-borderSubtle rounded p-4 bg-canvas space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-ink">
                4G Dead-Zone Offline SMS Fallback
              </p>
              <p className="text-xs text-inkMuted">
                Compresses active record under 160 characters for SMS transmission.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.offlineSmsMode}
              onClick={() => onToggleOfflineSms(!state.offlineSmsMode)}
              className={`px-3.5 py-2 text-sm font-semibold rounded border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                state.offlineSmsMode
                  ? "bg-amber-700 border-amber-800 text-white"
                  : "bg-surface border-borderSubtle text-ink hover:bg-surfaceMuted"
              }`}
            >
              {state.offlineSmsMode ? "Offline SMS Active" : "Enable Offline SMS"}
            </button>
          </div>

          {state.offlineSmsMode && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-inkMuted">
                <span>SMS Packet</span>
                <span>{state.smsPayload.length}/160 chars</span>
              </div>
              <p className="font-mono text-xs bg-surface border border-borderSubtle rounded p-2.5 text-ink break-all">
                {state.smsPayload}
              </p>
              {state.smsDeliveredAt && (
                <p className="text-xs text-amber-800 font-medium">
                  Packet logged at {state.smsDeliveredAt}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
