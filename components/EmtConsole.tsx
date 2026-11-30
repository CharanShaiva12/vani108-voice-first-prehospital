"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { HandoverState, VoiceLanguage } from "@/lib/types";
import { NH275_CORRIDORS, getCorridorById } from "@/lib/corridors";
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
  onCorridorChange,
  onProcessTranscript,
  onToggleOfflineSms,
  onConfirmHandover,
  onResetHandover,
}: EmtConsoleProps) {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [micStatus, setMicStatus] = useState<string>("Standby. Click Start Live Voice Capture.");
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
          "Microphone permission denied. Enable microphone access in browser settings or use Manual Transcript Entry below."
        );
        setMicStatus("Microphone permission denied.");
        isListeningRef.current = false;
        setIsListening(false);
        stopAudioVisualizer();
      } else if (event.error === "audio-capture") {
        setMicError(
          "No active microphone detected. Connect a microphone or use Manual Transcript Entry below."
        );
        setMicStatus("No microphone detected.");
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

  // Pause recognition while speechSynthesis speaks, and resume automatically after
  useEffect(() => {
    isTtsSpeakingRef.current = isTtsSpeaking;
    if (!isListeningRef.current) return;

    if (isTtsSpeaking) {
      setMicStatus("Audio read-back speaking (mic paused to prevent feedback loop)...");
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    } else {
      setMicStatus("Listening live for EMT report...");
      if (recognitionRef.current) {
        try {
          recognitionRef.current.lang = languageRef.current;
          recognitionRef.current.start();
        } catch {
          // Already started or restarting via onend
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
    setMicStatus("Standby. Click Start Live Voice Capture.");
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
        "Web Speech API (SpeechRecognition) is not supported in this browser. Use Google Chrome or Microsoft Edge for live voice capture, or use Manual Transcript Entry below."
      );
      setMicStatus("Browser SpeechRecognition unsupported.");
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError(
        "Microphone capture API (getUserMedia) is unavailable in this context. Use HTTPS or localhost, or enter text via Manual Transcript Entry below."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      startAudioVisualizer(stream);
    } catch {
      setMicError(
        "Microphone access was blocked or no microphone is connected. Allow mic permission in the address bar or use Manual Transcript Entry below."
      );
      setMicStatus("Microphone permission required.");
      return;
    }

    isListeningRef.current = true;
    const started = createAndStartRecognition();
    if (started) {
      setIsListening(true);
      setMicStatus("Listening live for EMT report...");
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

  const activeCorridor = getCorridorById(state.corridorId);
  const { atmist } = state;

  return (
    <section
      aria-label="108 Ambulance EMT Hands-Free Console"
      className="bg-surface border border-borderSubtle rounded flex flex-col"
    >
      {/* Pane Header */}
      <div className="px-4 py-3 border-b border-borderSubtle flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-inkMuted">
            Unit {state.ambulanceId}
          </p>
          <h2 className="text-base font-semibold text-ink">
            108 Ambulance EMT Hands-Free Console
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onTtsMutedChange(!ttsMuted)}
            className="px-2.5 py-1.5 text-xs font-medium border border-borderSubtle rounded bg-canvas hover:bg-surfaceMuted text-ink inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-pressed={ttsMuted}
          >
            <VolumeIcon className="w-3.5 h-3.5" />
            <span>{ttsMuted ? "Audio Read-Back Muted" : "Audio Read-Back On"}</span>
          </button>
          <button
            type="button"
            onClick={onResetHandover}
            className="px-2.5 py-1.5 text-xs font-medium border border-borderSubtle rounded bg-canvas hover:bg-surfaceMuted text-inkMuted hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Reset Session
          </button>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Active NH-275 Corridor & Accident Zone Selector */}
        <div className="border border-borderSubtle rounded bg-canvas p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="corridor-select"
              className="text-xs font-semibold uppercase tracking-wider text-inkMuted"
            >
              Active NH-275 Corridor and Accident Zone
            </label>
            <span className="text-[11px] font-mono text-inkMuted">
              Auto-switches on town mention
            </span>
          </div>
          <select
            id="corridor-select"
            value={state.corridorId}
            onChange={(e) => onCorridorChange(e.target.value)}
            className="w-full text-xs border border-borderSubtle rounded bg-surface px-3 py-2 text-ink font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {NH275_CORRIDORS.map((corridor) => (
              <option key={corridor.id} value={corridor.id}>
                {corridor.name}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-inkMuted">
            Primary Receiving ER:{" "}
            <span className="font-semibold text-ink">{activeCorridor.primaryHospital}</span>
            {" | "}Base ETA: {activeCorridor.baseEtaMinutes} mins
          </p>
        </div>

        {/* Primary Live Voice Capture Controls */}
        <div className="border border-borderSubtle rounded bg-canvas p-4 space-y-3">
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
              {isListening ? <StopIcon className="w-4 h-4" /> : <MicIcon className="w-4 h-4" />}
              <span>
                {isListening ? "Stop Live Voice Capture" : "Start Live Voice Capture"}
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
                className="text-xs border border-borderSubtle rounded bg-surface px-2.5 py-2 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-inkMuted">
            <span>{micStatus}</span>
            <span>{isListening ? "MIC ACTIVE" : "STANDBY"}</span>
          </div>

          {/* Live Audio Level Indicator */}
          <div
            className="h-12 border border-borderSubtle rounded bg-surface px-3 flex items-center justify-between gap-1"
            aria-label={isListening ? "Live microphone audio level" : "Microphone idle"}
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
              className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2"
            >
              {micError}
            </p>
          )}

          {/* Real-Time Interim & Final Transcript */}
          <div className="text-xs space-y-1">
            <div className="flex items-center justify-between text-inkMuted">
              <span className="font-medium uppercase tracking-wider text-[11px]">
                {interimTranscript
                  ? "Live Interim Transcript"
                  : isListening
                  ? "Live Voice Transcript"
                  : "Captured Voice Transcript"}
              </span>
              {state.isConfirmed && (
                <span className="inline-flex items-center gap-1 text-green-800 font-medium">
                  <CheckIcon className="w-3.5 h-3.5" />
                  EMT Confirmed
                </span>
              )}
            </div>
            <p className="font-mono text-xs bg-surface border border-borderSubtle rounded p-2.5 text-ink min-h-[46px]">
              {interimTranscript
                ? interimTranscript
                : state.lastTranscript || "Ready for live EMT voice report."}
            </p>
          </div>

          {/* Manual Transcript Entry (Fallback for environments without a physical microphone) */}
          <form onSubmit={handleManualSubmit} className="space-y-1.5 pt-1">
            <label
              htmlFor="manual-transcript-input"
              className="block text-[11px] font-medium text-inkMuted"
            >
              Manual Transcript Entry (for environments without a physical microphone)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="manual-transcript-input"
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder='Speak or enter report (e.g., "male 45, bike crash near Mandya, BP 80 by 50, pulse 128, oxygen 88")'
                className="flex-1 text-xs border border-borderSubtle rounded bg-surface px-3 py-2 text-ink placeholder:text-inkMuted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              <button
                type="submit"
                className="px-3.5 py-2 text-xs font-medium rounded border border-borderSubtle bg-surface hover:bg-surfaceMuted text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent shrink-0"
              >
                Parse Transcript
              </button>
            </div>
          </form>
        </div>

        {/* Closed-Loop Audio Read-Back Banner */}
        <div className="border border-borderSubtle rounded bg-surfaceMuted px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-inkMuted">
              Closed-Loop Audio Read-Back
            </p>
            <p className="text-xs text-ink mt-0.5 truncate">
              {lastSpokenSummary ||
                "Spoken confirmation under 4s triggers automatically after live extraction."}
            </p>
          </div>
          <button
            type="button"
            onClick={onConfirmHandover}
            disabled={!state.hasActiveReport}
            className="px-3 py-1.5 text-xs font-semibold rounded bg-accent text-white hover:bg-accentHover disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent shrink-0"
          >
            Confirm Handover
          </button>
        </div>

        {/* Structured ATMIST Extraction View */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
            Deterministic ATMIST Extraction
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <div className="border border-borderSubtle rounded p-2.5 bg-canvas">
              <span className="block text-[11px] text-inkMuted">Age / Gender</span>
              <span className="font-mono font-semibold text-ink">
                {atmist.age !== null || atmist.gender !== null
                  ? `${atmist.age ?? "Not reported"} / ${atmist.gender ?? "Not reported"}`
                  : "Not reported"}
              </span>
            </div>
            <div className="border border-borderSubtle rounded p-2.5 bg-canvas">
              <span className="block text-[11px] text-inkMuted">Blood Pressure</span>
              <span className="font-mono font-semibold text-ink">
                {atmist.systolicBP !== null && atmist.diastolicBP !== null
                  ? `${atmist.systolicBP}/${atmist.diastolicBP} mmHg`
                  : "Not reported"}
              </span>
            </div>
            <div className="border border-borderSubtle rounded p-2.5 bg-canvas">
              <span className="block text-[11px] text-inkMuted">Pulse / SpO2</span>
              <span className="font-mono font-semibold text-ink">
                {atmist.heartRate !== null ? `${atmist.heartRate} bpm` : "Not reported"}
                {" | "}
                {atmist.spo2 !== null ? `${atmist.spo2}%` : "Not reported"}
              </span>
            </div>
            <div className="border border-borderSubtle rounded p-2.5 bg-canvas">
              <span className="block text-[11px] text-inkMuted">Incident Location</span>
              <span
                className="font-medium text-ink truncate block"
                title={atmist.incidentLocation ?? "Not reported"}
              >
                {atmist.incidentLocation ?? "Not reported"}
              </span>
            </div>
            <div className="border border-borderSubtle rounded p-2.5 bg-canvas col-span-2">
              <span className="block text-[11px] text-inkMuted">Mechanism</span>
              <span
                className="font-medium text-ink truncate block"
                title={atmist.mechanism ?? "Not reported"}
              >
                {atmist.mechanism ?? "Not reported"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="border border-borderSubtle rounded p-2.5 bg-canvas">
              <span className="block text-[11px] text-inkMuted mb-1">Injuries / Findings</span>
              <p className="text-ink">
                {atmist.injuries.length > 0 ? atmist.injuries.join(", ") : "Not reported"}
              </p>
            </div>
            <div className="border border-borderSubtle rounded p-2.5 bg-canvas">
              <span className="block text-[11px] text-inkMuted mb-1">Treatments Given</span>
              <p className="text-ink">
                {atmist.treatments.length > 0 ? atmist.treatments.join(", ") : "Not reported"}
              </p>
            </div>
          </div>
        </div>

        {/* 4G Dead-Zone Offline SMS Fallback Toggle */}
        <div className="border border-borderSubtle rounded p-3.5 bg-canvas space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-ink">
                4G Dead-Zone Offline SMS Fallback
              </p>
              <p className="text-[11px] text-inkMuted">
                Compresses the active patient record into an under-160-character SMS packet.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.offlineSmsMode}
              onClick={() => onToggleOfflineSms(!state.offlineSmsMode)}
              className={`px-3 py-1.5 text-xs font-semibold rounded border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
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
              <div className="flex items-center justify-between text-[11px] font-mono text-inkMuted">
                <span>SMS Packet Preview</span>
                <span>{state.smsPayload.length}/160 chars</span>
              </div>
              <p className="font-mono text-xs bg-surface border border-borderSubtle rounded p-2 text-ink break-all">
                {state.smsPayload}
              </p>
              {state.smsDeliveredAt && (
                <p className="text-[11px] text-amber-800 font-medium">
                  Packet logged for SMS gateway transmission at {state.smsDeliveredAt}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
