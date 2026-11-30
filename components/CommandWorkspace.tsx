"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  HandoverState,
  TimelineEvent,
  ViewMode,
  VoiceLanguage,
} from "@/lib/types";
import { createEmptyAtmist, parseClinicalTranscript } from "@/lib/clinical-parser";
import {
  buildAudioReadback,
  calculateShockIndex,
  classifyTriage,
  generateErChecklist,
} from "@/lib/triage";
import {
  NH275_CORRIDORS,
  detectCorridorFromTranscript,
  getCorridorById,
} from "@/lib/corridors";
import { buildSmsPayload } from "@/lib/sms-encoder";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { EmtConsole } from "./EmtConsole";
import { ErBoard } from "./ErBoard";

const CHANNEL_NAME = "vani108-handover-sync";

function formatClockTime(): string {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function createInitialState(corridorId = NH275_CORRIDORS[0].id): HandoverState {
  const corridor = getCorridorById(corridorId);
  const emptyAtmist = createEmptyAtmist();
  const triage = "AWAITING VITALS";
  return {
    ambulanceId: "KA-09-G-108",
    corridorId: corridor.id,
    destinationHospital: corridor.primaryHospital,
    etaSeconds: corridor.baseEtaSeconds,
    hasActiveReport: false,
    atmist: emptyAtmist,
    triage,
    shockIndex: null,
    lastTranscript: "",
    isConfirmed: false,
    offlineSmsMode: false,
    smsPayload: buildSmsPayload("KA-09-G-108", emptyAtmist, null, triage),
    smsDeliveredAt: null,
    erStatus: "STANDBY",
    divertHospital: null,
    abhaId: "",
    abhaConsent: false,
    checklist: [],
    timeline: [],
    lastUpdatedAt: "",
  };
}

export function CommandWorkspace() {
  const [state, setState] = useState<HandoverState>(() => createInitialState());
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [language, setLanguage] = useState<VoiceLanguage>("en-IN");
  const [ttsMuted, setTtsMuted] = useState(false);
  const [isTtsSpeaking, setIsTtsSpeaking] = useState(false);
  const [lastSpokenSummary, setLastSpokenSummary] = useState("");

  const channelRef = useRef<BroadcastChannel | null>(null);
  const ttsMutedRef = useRef(ttsMuted);
  const languageRef = useRef(language);

  useEffect(() => {
    ttsMutedRef.current = ttsMuted;
  }, [ttsMuted]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const speakText = useCallback((text: string) => {
    setLastSpokenSummary(text);
    if (
      ttsMutedRef.current ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = languageRef.current;
      utterance.rate = 1.06;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setIsTtsSpeaking(true);
      };
      utterance.onend = () => {
        setIsTtsSpeaking(false);
      };
      utterance.onerror = () => {
        setIsTtsSpeaking(false);
      };

      setIsTtsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsTtsSpeaking(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
      return;
    }
    const ch = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = ch;
    ch.onmessage = (event) => {
      if (event.data && event.data.type === "SYNC_STATE") {
        setState(event.data.payload as HandoverState);
      }
    };
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, []);

  const broadcastState = useCallback((nextState: HandoverState) => {
    if (channelRef.current) {
      channelRef.current.postMessage({ type: "SYNC_STATE", payload: nextState });
    }
  }, []);

  const updateAndSync = useCallback(
    (updater: (prev: HandoverState) => HandoverState) => {
      setState((prev) => {
        const next = updater(prev);
        broadcastState(next);
        return next;
      });
    },
    [broadcastState]
  );

  // Live ticking ETA countdown only when an active emergency report exists
  useEffect(() => {
    const timer = setInterval(() => {
      setState((prev) => {
        if (!prev.hasActiveReport || prev.etaSeconds <= 0) return prev;
        return { ...prev, etaSeconds: prev.etaSeconds - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCorridorChange = useCallback(
    (corridorId: string) => {
      const corridor = getCorridorById(corridorId);
      const now = formatClockTime();
      updateAndSync((prev) => {
        const events = [...prev.timeline];
        if (prev.hasActiveReport) {
          events.unshift({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: now,
            source: "SYSTEM",
            title: "Corridor Updated",
            detail: `Switched to ${corridor.name}. Primary ER: ${corridor.primaryHospital}.`,
          });
        }
        return {
          ...prev,
          corridorId: corridor.id,
          destinationHospital: corridor.primaryHospital,
          etaSeconds: corridor.baseEtaSeconds,
          divertHospital: null,
          erStatus: prev.hasActiveReport ? "ALERT RECEIVED" : "STANDBY",
          timeline: events,
          lastUpdatedAt: prev.hasActiveReport ? now : prev.lastUpdatedAt,
        };
      });
    },
    [updateAndSync]
  );

  const handleProcessTranscript = useCallback(
    (transcript: string, options?: { sourceLabel?: string }) => {
      const sourceLabel = options?.sourceLabel ?? "Live Mic";
      const now = formatClockTime();
      let spokenAfter = "";

      updateAndSync((prev) => {
        const parsed = parseClinicalTranscript(transcript, prev.atmist, false);

        if (parsed.command === "confirm") {
          if (!prev.hasActiveReport) {
            return prev;
          }
          const confirmEvent: TimelineEvent = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: now,
            source: "EMT",
            title: "EMT Confirmed Handover",
            detail: `Confirmed ${prev.triage} pre-arrival alert to ${
              prev.divertHospital ?? prev.destinationHospital
            }.`,
            triage: prev.triage,
          };
          spokenAfter = "Handover confirmed and locked for ER team.";
          return {
            ...prev,
            isConfirmed: true,
            lastUpdatedAt: now,
            timeline: [confirmEvent, ...prev.timeline],
          };
        }

        // Check if transcript mentions a town along NH-275 to auto-switch corridor
        const detectedCorridor = detectCorridorFromTranscript(transcript);
        const targetCorridor = detectedCorridor ?? getCorridorById(prev.corridorId);
        const corridorChanged =
          detectedCorridor !== null && detectedCorridor.id !== prev.corridorId;

        const nextAtmist = parsed.atmist;
        const nextSi = calculateShockIndex(nextAtmist.heartRate, nextAtmist.systolicBP);
        const nextTriage = classifyTriage(nextAtmist, nextSi);
        const prevCheckedMap = prev.checklist.reduce<Record<string, boolean>>(
          (acc, item) => {
            acc[item.id] = item.checked;
            return acc;
          },
          {}
        );
        const nextChecklist = generateErChecklist(
          nextAtmist,
          nextTriage,
          prevCheckedMap
        );
        const nextSms = buildSmsPayload(
          prev.ambulanceId,
          nextAtmist,
          nextSi,
          nextTriage
        );

        const eventsToAdd: TimelineEvent[] = [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: now,
            source: prev.offlineSmsMode ? "SMS_GATEWAY" : "EMT",
            title: prev.hasActiveReport
              ? `En-Route Update (${sourceLabel})`
              : `Initial Report (${sourceLabel})`,
            detail: transcript,
            triage: nextTriage,
          },
        ];

        if (corridorChanged) {
          eventsToAdd.unshift({
            id: `${Date.now()}-corridor`,
            timestamp: now,
            source: "SYSTEM",
            title: "Auto-Switched NH-275 Corridor",
            detail: `Matched location in voice report. Routed to ${targetCorridor.primaryHospital}.`,
          });
        }

        const activeHospital = corridorChanged
          ? targetCorridor.primaryHospital
          : prev.divertHospital ?? prev.destinationHospital;

        spokenAfter = buildAudioReadback(
          nextAtmist,
          nextSi,
          nextTriage,
          activeHospital
        );

        return {
          ...prev,
          hasActiveReport: true,
          corridorId: targetCorridor.id,
          destinationHospital: targetCorridor.primaryHospital,
          etaSeconds: corridorChanged ? targetCorridor.baseEtaSeconds : prev.etaSeconds,
          divertHospital: corridorChanged ? null : prev.divertHospital,
          atmist: nextAtmist,
          shockIndex: nextSi,
          triage: nextTriage,
          lastTranscript: transcript,
          isConfirmed: false,
          erStatus:
            corridorChanged || prev.erStatus === "STANDBY"
              ? "ALERT RECEIVED"
              : prev.erStatus,
          smsPayload: nextSms,
          smsDeliveredAt: prev.offlineSmsMode ? now : prev.smsDeliveredAt,
          checklist: nextChecklist,
          timeline: [...eventsToAdd, ...prev.timeline],
          lastUpdatedAt: now,
        };
      });

      if (spokenAfter) {
        speakText(spokenAfter);
      }
    },
    [speakText, updateAndSync]
  );

  const handleToggleOfflineSms = useCallback(
    (enabled: boolean) => {
      const now = formatClockTime();
      updateAndSync((prev) => {
        const smsPacket = buildSmsPayload(
          prev.ambulanceId,
          prev.atmist,
          prev.shockIndex,
          prev.triage
        );
        const ev: TimelineEvent = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: now,
          source: "SMS_GATEWAY",
          title: enabled
            ? "4G Dead-Zone: Offline SMS Fallback Activated"
            : "4G Connectivity Restored",
          detail: enabled
            ? `Compressed packet (${smsPacket.length} chars) queued: ${smsPacket}`
            : "Switched back to primary live data channel.",
        };
        return {
          ...prev,
          offlineSmsMode: enabled,
          smsPayload: smsPacket,
          smsDeliveredAt: enabled ? now : prev.smsDeliveredAt,
          timeline: [ev, ...prev.timeline],
          lastUpdatedAt: now,
        };
      });
    },
    [updateAndSync]
  );

  const handleConfirmHandover = useCallback(() => {
    handleProcessTranscript("confirm", { sourceLabel: "EMT Button" });
  }, [handleProcessTranscript]);

  const handleResetHandover = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsTtsSpeaking(false);
    setLastSpokenSummary("");
    const fresh = createInitialState(state.corridorId);
    setState(fresh);
    broadcastState(fresh);
  }, [broadcastState, state.corridorId]);

  const handleToggleChecklistItem = useCallback(
    (id: string) => {
      updateAndSync((prev) => ({
        ...prev,
        checklist: prev.checklist.map((item) =>
          item.id === id ? { ...item, checked: !item.checked } : item
        ),
      }));
    },
    [updateAndSync]
  );

  const handleBayReady = useCallback(() => {
    if (!state.hasActiveReport) return;
    const now = formatClockTime();
    const hospital = state.divertHospital ?? state.destinationHospital;
    const spoken = `${hospital} Trauma Bay is ready for arrival`;
    updateAndSync((prev) => {
      const ev: TimelineEvent = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: now,
        source: "ER",
        title: "ER Status: BAY READY",
        detail: spoken,
      };
      return {
        ...prev,
        erStatus: "BAY READY",
        timeline: [ev, ...prev.timeline],
        lastUpdatedAt: now,
      };
    });
    speakText(spoken);
  }, [speakText, state.destinationHospital, state.divertHospital, state.hasActiveReport, updateAndSync]);

  const handleDivertHospital = useCallback(
    (hospital: string) => {
      if (!state.hasActiveReport) return;
      const now = formatClockTime();
      const primary = state.destinationHospital;
      const spoken = `${primary} ER full. Divert immediately to ${hospital}`;
      updateAndSync((prev) => {
        const ev: TimelineEvent = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: now,
          source: "ER",
          title: "ER Diversion Issued",
          detail: spoken,
        };
        return {
          ...prev,
          erStatus: "DIVERTED",
          divertHospital: hospital,
          timeline: [ev, ...prev.timeline],
          lastUpdatedAt: now,
        };
      });
      speakText(spoken);
    },
    [speakText, state.destinationHospital, state.hasActiveReport, updateAndSync]
  );

  const handleAbhaIdChange = useCallback(
    (value: string) => {
      updateAndSync((prev) => ({ ...prev, abhaId: value }));
    },
    [updateAndSync]
  );

  const handleAbhaConsentChange = useCallback(
    (value: boolean) => {
      updateAndSync((prev) => ({ ...prev, abhaConsent: value }));
    },
    [updateAndSync]
  );

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <SiteHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        showViewToggles
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
              Pre-Hospital Voice Triage and ER Command Workspace
            </h1>
            <p className="text-xs sm:text-sm text-inkMuted mt-0.5">
              Speak hands-free along the NH-275 Mysuru-Bengaluru corridor to extract ATMIST vitals, compute deterministic Shock Index, and alert the receiving ER.
            </p>
          </div>
          {state.lastUpdatedAt && (
            <span className="font-mono text-xs text-inkMuted">
              Last synced: {state.lastUpdatedAt}
            </span>
          )}
        </div>

        <div
          className={`grid gap-5 items-start ${
            viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {(viewMode === "split" || viewMode === "emt") && (
            <EmtConsole
              state={state}
              language={language}
              onLanguageChange={setLanguage}
              ttsMuted={ttsMuted}
              onTtsMutedChange={setTtsMuted}
              isTtsSpeaking={isTtsSpeaking}
              lastSpokenSummary={lastSpokenSummary}
              onCorridorChange={handleCorridorChange}
              onProcessTranscript={handleProcessTranscript}
              onToggleOfflineSms={handleToggleOfflineSms}
              onConfirmHandover={handleConfirmHandover}
              onResetHandover={handleResetHandover}
            />
          )}

          {(viewMode === "split" || viewMode === "er") && (
            <ErBoard
              state={state}
              onToggleChecklistItem={handleToggleChecklistItem}
              onBayReady={handleBayReady}
              onDivertHospital={handleDivertHospital}
              onAbhaIdChange={handleAbhaIdChange}
              onAbhaConsentChange={handleAbhaConsentChange}
            />
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
