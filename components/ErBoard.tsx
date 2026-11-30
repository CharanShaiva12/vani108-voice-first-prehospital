"use client";

import React, { useEffect, useState } from "react";
import { HandoverState, TriageLevel } from "@/lib/types";
import { getCorridorById } from "@/lib/corridors";
import { DownloadIcon } from "./Icons";

interface ErBoardProps {
  state: HandoverState;
  onToggleChecklistItem: (id: string) => void;
  onBayReady: () => void;
  onDivertHospital: (hospital: string) => void;
  onAbhaIdChange: (value: string) => void;
  onAbhaConsentChange: (value: boolean) => void;
}

function formatEta(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getTriageBadgeClasses(triage: TriageLevel): string {
  switch (triage) {
    case "CRITICAL RED":
      return "bg-red-700 text-white border-red-800";
    case "URGENT YELLOW":
      return "bg-amber-600 text-white border-amber-700";
    case "STABLE GREEN":
      return "bg-green-700 text-white border-green-800";
    default:
      return "bg-surfaceMuted text-ink border-borderSubtle";
  }
}

export function ErBoard({
  state,
  onToggleChecklistItem,
  onBayReady,
  onDivertHospital,
  onAbhaIdChange,
  onAbhaConsentChange,
}: ErBoardProps) {
  const activeCorridor = getCorridorById(state.corridorId);
  const [divertMenuOpen, setDivertMenuOpen] = useState(false);
  const [selectedDivert, setSelectedDivert] = useState(
    activeCorridor.alternateHospitals[0]
  );
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedDivert(activeCorridor.alternateHospitals[0]);
    setDivertMenuOpen(false);
  }, [activeCorridor]);

  const { atmist, shockIndex, triage } = state;
  const numericSi = shockIndex !== null ? parseFloat(shockIndex) : 0;
  const gaugeWidthPct = Math.min(
    100,
    Math.max(8, Math.round((numericSi / 2.0) * 100))
  );

  const abhaDigits = state.abhaId.replace(/\D/g, "");
  const isAbhaValid = abhaDigits.length === 0 || abhaDigits.length === 14;

  const handleExportSummary = () => {
    const lines = [
      "VANI108 PRE-HOSPITAL MEDICO-LEGAL HANDOVER SUMMARY",
      "==================================================",
      `Generated At: ${new Date().toLocaleString("en-IN")}`,
      `Ambulance Unit: ${state.ambulanceId}`,
      `Active Corridor: ${activeCorridor.name}`,
      `Primary Receiving Hospital: ${activeCorridor.primaryHospital}`,
      `Assigned Destination: ${state.divertHospital ?? state.destinationHospital}`,
      `ER Status: ${state.erStatus}`,
      `Triage Classification: ${state.triage}`,
      `Shock Index: ${state.shockIndex ?? "Not calculated"}`,
      `ETA Remaining: ${formatEta(state.etaSeconds)}`,
      "",
      "PATIENT AND ATMIST CLINICAL RECORD",
      `Age: ${atmist.age ?? "Not reported"}`,
      `Gender: ${atmist.gender ?? "Not reported"}`,
      `Incident Location: ${atmist.incidentLocation ?? "Not reported"}`,
      `Mechanism: ${atmist.mechanism ?? "Not reported"}`,
      `Blood Pressure: ${
        atmist.systolicBP !== null && atmist.diastolicBP !== null
          ? `${atmist.systolicBP}/${atmist.diastolicBP} mmHg`
          : "Not reported"
      }`,
      `Heart Rate: ${atmist.heartRate !== null ? `${atmist.heartRate} bpm` : "Not reported"}`,
      `SpO2: ${atmist.spo2 !== null ? `${atmist.spo2}%` : "Not reported"}`,
      `Injuries: ${atmist.injuries.length > 0 ? atmist.injuries.join("; ") : "Not reported"}`,
      `Treatments: ${atmist.treatments.length > 0 ? atmist.treatments.join("; ") : "Not reported"}`,
      "",
      "ABHA CONSENT AND RECORD",
      `ABHA Health ID (14-digit): ${abhaDigits.length === 14 ? abhaDigits : "Not provided"}`,
      `Patient / Attendant Consent Recorded: ${state.abhaConsent ? "YES" : "NO"}`,
      `EMT Confirmation: ${state.isConfirmed ? "CONFIRMED" : "PENDING"}`,
      "",
      "CHRONOLOGICAL VOICE AND ER TIMELINE",
      ...(state.timeline.length > 0
        ? state.timeline.map(
            (ev) => `[${ev.timestamp}] (${ev.source}) ${ev.title}: ${ev.detail}`
          )
        : ["No events recorded."]),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Vani108_Handover_${state.ambulanceId}_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice(
      "Medico-legal handover summary downloaded. Use Print Sheet for a physical ER copy."
    );
  };

  return (
    <section
      aria-label="Receiving Hospital ER Pre-Arrival Board"
      className="bg-surface border border-borderSubtle rounded flex flex-col"
    >
      {/* Pane Header */}
      <div className="px-4 py-3 border-b border-borderSubtle flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-mono uppercase tracking-wider text-inkMuted truncate">
            {state.divertHospital ?? state.destinationHospital}
          </p>
          <h2 className="text-base font-semibold text-ink">
            Receiving Hospital ER Pre-Arrival Board
          </h2>
        </div>
        <span className="font-mono text-xs px-2.5 py-1 rounded border border-borderSubtle bg-canvas text-ink font-semibold shrink-0">
          {state.erStatus}
        </span>
      </div>

      <div className="p-4 space-y-5">
        {/* Standby or Active Ambulance Alert Card */}
        <div className="border border-borderSubtle rounded bg-canvas p-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-inkMuted">
                {state.hasActiveReport ? "Active Ambulance Alert" : "Standby Monitor"}
              </span>
              <div className="flex flex-wrap items-center gap-3 mt-0.5">
                <span className="font-mono text-lg font-bold text-ink">
                  {state.ambulanceId}
                </span>
                <span
                  className={`px-2.5 py-0.5 text-xs font-mono font-semibold rounded border ${getTriageBadgeClasses(
                    triage
                  )}`}
                >
                  {triage}
                </span>
              </div>
              <p className="text-[11px] text-inkMuted mt-1">
                {state.hasActiveReport
                  ? `Corridor: ${activeCorridor.stretchLabel}`
                  : "Ready for live EMT voice report."}
              </p>
            </div>

            <div className="text-right">
              <span className="text-[11px] font-mono uppercase tracking-wider text-inkMuted block">
                {state.hasActiveReport ? "Live ETA" : "Base Corridor ETA"}
              </span>
              <span className="font-mono text-2xl font-bold text-ink tabular-nums">
                {formatEta(state.etaSeconds)}
              </span>
            </div>
          </div>

          {/* Shock Index Gauge */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-inkMuted">
                Shock Index (HR / Systolic BP)
              </span>
              <span className="font-mono font-bold text-ink">
                {shockIndex !== null ? shockIndex : "Not calculated"}
              </span>
            </div>
            <div
              className="w-full h-2.5 bg-surface border border-borderSubtle rounded overflow-hidden"
              role="progressbar"
              aria-valuenow={numericSi}
              aria-valuemin={0}
              aria-valuemax={2}
              aria-label="Shock Index severity gauge"
            >
              <div
                className={`h-full transition-all duration-300 ${
                  triage === "CRITICAL RED"
                    ? "bg-red-700"
                    : triage === "URGENT YELLOW"
                    ? "bg-amber-600"
                    : triage === "STABLE GREEN"
                    ? "bg-green-700"
                    : "bg-borderSubtle"
                }`}
                style={{ width: shockIndex !== null ? `${gaugeWidthPct}%` : "0%" }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-inkMuted">
              <span>0.0 Normal (&lt;0.8)</span>
              <span>0.8 Urgent</span>
              <span>1.0+ Critical</span>
            </div>
          </div>

          {/* Structured Vitals Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-surface border border-borderSubtle rounded p-2.5">
              <span className="block text-[11px] text-inkMuted">BP (mmHg)</span>
              <span className="font-mono text-sm font-bold text-ink">
                {atmist.systolicBP !== null && atmist.diastolicBP !== null
                  ? `${atmist.systolicBP}/${atmist.diastolicBP}`
                  : "Not reported"}
              </span>
            </div>
            <div className="bg-surface border border-borderSubtle rounded p-2.5">
              <span className="block text-[11px] text-inkMuted">Heart Rate</span>
              <span className="font-mono text-sm font-bold text-ink">
                {atmist.heartRate !== null ? `${atmist.heartRate} bpm` : "Not reported"}
              </span>
            </div>
            <div className="bg-surface border border-borderSubtle rounded p-2.5">
              <span className="block text-[11px] text-inkMuted">SpO2</span>
              <span className="font-mono text-sm font-bold text-ink">
                {atmist.spo2 !== null ? `${atmist.spo2}%` : "Not reported"}
              </span>
            </div>
            <div className="bg-surface border border-borderSubtle rounded p-2.5">
              <span className="block text-[11px] text-inkMuted">Patient</span>
              <span className="font-mono text-sm font-bold text-ink">
                {atmist.age !== null || atmist.gender !== null
                  ? `${atmist.gender ? atmist.gender[0] : "?"}${atmist.age ?? "?"}`
                  : "Not reported"}
              </span>
            </div>
          </div>
        </div>

        {/* Two-Way ER Response Controls */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
              Two-Way ER Response Controls
            </h3>
            {!state.hasActiveReport && (
              <span className="text-[11px] text-inkMuted">
                Active once live report arrives
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onBayReady}
              disabled={!state.hasActiveReport}
              className="px-4 py-2 text-xs font-semibold rounded bg-accent hover:bg-accentHover text-white disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Bay Ready
            </button>
            <button
              type="button"
              onClick={() => setDivertMenuOpen((prev) => !prev)}
              disabled={!state.hasActiveReport}
              className="px-4 py-2 text-xs font-semibold rounded border border-red-700 text-red-800 bg-red-50 hover:bg-red-100 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
              aria-expanded={divertMenuOpen}
            >
              ER Full: Divert
            </button>
          </div>

          {divertMenuOpen && state.hasActiveReport && (
            <div className="border border-borderSubtle rounded bg-canvas p-3 space-y-2.5">
              <label
                htmlFor="alternate-hospital-select"
                className="block text-xs font-medium text-ink"
              >
                Select Alternate Hospital ({activeCorridor.stretchLabel})
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  id="alternate-hospital-select"
                  value={selectedDivert}
                  onChange={(e) => setSelectedDivert(e.target.value)}
                  className="flex-1 text-xs border border-borderSubtle rounded bg-surface px-2.5 py-2 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {activeCorridor.alternateHospitals.map((hosp) => (
                    <option key={hosp} value={hosp}>
                      {hosp}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onDivertHospital(selectedDivert);
                    setDivertMenuOpen(false);
                  }}
                  className="px-3 py-2 text-xs font-semibold rounded bg-red-700 hover:bg-red-800 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
                >
                  Confirm Diversion
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Auto-Generated ER Prep Checklist */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
            Auto-Generated ER Prep Checklist
          </h3>
          {state.checklist.length === 0 ? (
            <p className="text-xs text-inkMuted border border-borderSubtle rounded bg-canvas p-3">
              Checklist generates dynamically once a live EMT voice report is parsed.
            </p>
          ) : (
            <ul className="divide-y divide-borderSubtle border border-borderSubtle rounded bg-canvas">
              {state.checklist.map((item) => (
                <li
                  key={item.id}
                  className="px-3 py-2.5 flex items-center justify-between gap-3"
                >
                  <label className="flex items-center gap-2.5 text-xs text-ink cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => onToggleChecklistItem(item.id)}
                      className="w-4 h-4 accent-accent rounded border-borderSubtle"
                    />
                    <span
                      className={
                        item.checked ? "line-through text-inkMuted" : "font-medium"
                      }
                    >
                      {item.label}
                    </span>
                  </label>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                      item.priority === "STAT"
                        ? "border-red-300 bg-red-50 text-red-800"
                        : item.priority === "URGENT"
                        ? "border-amber-300 bg-amber-50 text-amber-800"
                        : "border-borderSubtle bg-surface text-inkMuted"
                    }`}
                  >
                    {item.priority}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Chronological En-Route Updates Timeline */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
            Chronological En-Route Updates Timeline
          </h3>
          {state.timeline.length === 0 ? (
            <p className="text-xs text-inkMuted border border-borderSubtle rounded bg-canvas p-3">
              Standby. No voice reports or ER events logged in this session yet.
            </p>
          ) : (
            <ol className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {state.timeline.map((ev) => (
                <li
                  key={ev.id}
                  className="border border-borderSubtle rounded bg-canvas px-3 py-2 text-xs space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{ev.title}</span>
                    <span className="font-mono text-[11px] text-inkMuted">
                      {ev.timestamp}
                    </span>
                  </div>
                  <p className="text-inkMuted">{ev.detail}</p>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Medico-Legal Handover and ABHA Consent Export */}
        <div className="border border-borderSubtle rounded bg-canvas p-3.5 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-inkMuted">
            Medico-Legal Handover and ABHA Consent Export
          </h3>
          <div className="space-y-2">
            <div>
              <label
                htmlFor="abha-id-input"
                className="block text-xs font-medium text-ink mb-1"
              >
                Optional 14-Digit ABHA Health ID
              </label>
              <input
                id="abha-id-input"
                type="text"
                inputMode="numeric"
                maxLength={17}
                value={state.abhaId}
                onChange={(e) => onAbhaIdChange(e.target.value)}
                placeholder="e.g., 91-1234-5678-9012"
                className="w-full text-xs font-mono border border-borderSubtle rounded bg-surface px-3 py-2 text-ink placeholder:text-inkMuted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              {!isAbhaValid && (
                <p className="text-[11px] text-amber-800 mt-1">
                  Enter 14 digits for a complete ABHA Health ID, or leave blank.
                </p>
              )}
            </div>

            <label className="flex items-start gap-2 text-xs text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={state.abhaConsent}
                onChange={(e) => onAbhaConsentChange(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-accent rounded border-borderSubtle"
              />
              <span>
                Patient or attendant verbal consent recorded for ABDM pre-arrival
                clinical handover.
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleExportSummary}
              disabled={!state.hasActiveReport}
              className="px-3.5 py-2 text-xs font-semibold rounded bg-accent hover:bg-accentHover text-white disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <DownloadIcon className="w-3.5 h-3.5" />
              <span>Export Handover Summary</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={!state.hasActiveReport}
              className="no-print px-3.5 py-2 text-xs font-medium rounded border border-borderSubtle bg-surface hover:bg-surfaceMuted text-ink disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Print Sheet
            </button>
          </div>

          {exportNotice && (
            <p className="text-[11px] text-green-800 font-medium">{exportNotice}</p>
          )}
        </div>
      </div>
    </section>
  );
}
