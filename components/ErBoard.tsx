"use client";

import React, { useEffect, useState } from "react";
import { HandoverState, TriageLevel } from "@/lib/types";
import {
  HOSPITAL_NETWORK,
  getCorridorById,
  getHospitalById,
} from "@/lib/fleet-data";
import { CorridorMap } from "./CorridorMap";
import { DownloadIcon } from "./Icons";

interface ErBoardProps {
  state: HandoverState;
  onToggleChecklistItem: (id: string) => void;
  onBayReady: () => void;
  onDivertHospital: (hospitalId: string) => void;
  onPatientPhoneChange: (value: string) => void;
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
  onPatientPhoneChange,
  onAbhaIdChange,
  onAbhaConsentChange,
}: ErBoardProps) {
  const activeCorridor = getCorridorById(state.corridorId);
  const alternateOptions = activeCorridor.alternateHospitalIds.map((id) =>
    getHospitalById(id)
  );
  const otherOptions = HOSPITAL_NETWORK.filter(
    (h) =>
      h.id !== state.hospitalId &&
      !activeCorridor.alternateHospitalIds.includes(h.id)
  );

  const [divertMenuOpen, setDivertMenuOpen] = useState(false);
  const [selectedDivertId, setSelectedDivertId] = useState(
    alternateOptions[0]?.id ?? HOSPITAL_NETWORK[0].id
  );
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedDivertId(activeCorridor.alternateHospitalIds[0]);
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

  const bpDisplay =
    atmist.systolicBP !== null
      ? `${atmist.systolicBP} / ${atmist.diastolicBP ?? "--"}`
      : "Not reported";

  const handleExportSummary = () => {
    const lines = [
      "VANI108 PRE-HOSPITAL MEDICO-LEGAL HANDOVER SUMMARY",
      "==================================================",
      `Generated At: ${new Date().toLocaleString("en-IN")}`,
      `Ambulance Unit: ${state.ambulanceId}`,
      `Highway Corridor: ${activeCorridor.name}`,
      `Assigned Receiving Hospital: ${state.divertHospital ?? state.destinationHospital}`,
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
        atmist.systolicBP !== null
          ? `${atmist.systolicBP}/${atmist.diastolicBP ?? "--"} mmHg`
          : "Not reported"
      }`,
      `Heart Rate: ${atmist.heartRate !== null ? `${atmist.heartRate} bpm` : "Not reported"}`,
      `SpO2: ${atmist.spo2 !== null ? `${atmist.spo2}%` : "Not reported"}`,
      `Injuries / Wounds: ${atmist.injuries.length > 0 ? atmist.injuries.join("; ") : "Not reported"}`,
      `Treatments Given: ${atmist.treatments.length > 0 ? atmist.treatments.join("; ") : "Not reported"}`,
      "",
      "PATIENT CONTACT AND ABHA RECORD",
      `Patient / Attendant Phone: ${state.patientPhone || "Not provided"}`,
      `ABHA Health ID (14-digit): ${abhaDigits.length === 14 ? abhaDigits : "Not provided"}`,
      `Verbal Consent Recorded: ${state.abhaConsent ? "YES" : "NO"}`,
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

    setExportNotice("Handover summary downloaded. Opening print preview.");
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <section
      aria-label="Receiving Hospital ER Pre-Arrival Board"
      className="bg-surface border border-borderSubtle rounded flex flex-col"
    >
      {/* Pane Header */}
      <div className="px-5 py-4 border-b border-borderSubtle flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-ink">
            Hospital ER Pre-Arrival Board
          </h2>
          <p className="text-sm text-inkMuted truncate">
            {state.divertHospital ?? state.destinationHospital}
          </p>
        </div>
        <span className="font-mono text-xs px-3 py-1.5 rounded border border-borderSubtle bg-canvas text-ink font-semibold shrink-0">
          {state.erStatus}
        </span>
      </div>

      <div className="p-5 space-y-6">
        {/* Active Ambulance Alert Card */}
        <div className="border border-borderSubtle rounded bg-canvas p-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-inkMuted">
                {state.hasActiveReport ? "Active Ambulance Alert" : "Standby Monitor"}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-1">
                <span className="font-mono text-xl font-bold text-ink">
                  {state.ambulanceId}
                </span>
                <span
                  className={`px-2.5 py-1 text-xs font-mono font-semibold rounded border ${getTriageBadgeClasses(
                    triage
                  )}`}
                >
                  {triage}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-inkMuted block">Live ETA</span>
              <span className="font-mono text-2xl font-bold text-ink tabular-nums">
                {formatEta(state.etaSeconds)}
              </span>
            </div>
          </div>

          {/* Shock Index Gauge */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-inkMuted">Shock Index</span>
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
          </div>

          {/* Structured Vitals Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-sm">
            <div className="bg-surface border border-borderSubtle rounded p-3">
              <span className="block text-xs text-inkMuted">BP (mmHg)</span>
              <span className="font-mono font-bold text-ink">{bpDisplay}</span>
            </div>
            <div className="bg-surface border border-borderSubtle rounded p-3">
              <span className="block text-xs text-inkMuted">Heart Rate</span>
              <span className="font-mono font-bold text-ink">
                {atmist.heartRate !== null ? `${atmist.heartRate} bpm` : "Not reported"}
              </span>
            </div>
            <div className="bg-surface border border-borderSubtle rounded p-3">
              <span className="block text-xs text-inkMuted">SpO2</span>
              <span className="font-mono font-bold text-ink">
                {atmist.spo2 !== null ? `${atmist.spo2}%` : "Not reported"}
              </span>
            </div>
            <div className="bg-surface border border-borderSubtle rounded p-3">
              <span className="block text-xs text-inkMuted">Patient</span>
              <span className="font-mono font-bold text-ink">
                {atmist.age !== null || atmist.gender !== null
                  ? `${atmist.gender ? atmist.gender[0] : "?"}${atmist.age ?? "?"}`
                  : "Not reported"}
              </span>
            </div>
          </div>

          {/* Injuries / Wounds Summary on ER Board */}
          <div className="bg-surface border border-borderSubtle rounded p-3 text-sm">
            <span className="block text-xs text-inkMuted mb-1">
              Injuries / Wounds Reported
            </span>
            <p className="font-medium text-ink">
              {atmist.injuries.length > 0
                ? atmist.injuries.join(", ")
                : "Not reported"}
            </p>
          </div>
        </div>

        {/* Interactive Live Corridor Map */}
        <CorridorMap state={state} />

        {/* Two-Way ER Response Controls */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-ink">
              ER Response Controls
            </h3>
            {!state.hasActiveReport && (
              <span className="text-xs text-inkMuted">
                Active once live report arrives
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onBayReady}
              disabled={!state.hasActiveReport}
              className="px-4 py-2 text-sm font-semibold rounded bg-accent hover:bg-accentHover text-white disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Bay Ready
            </button>
            <button
              type="button"
              onClick={() => setDivertMenuOpen((prev) => !prev)}
              disabled={!state.hasActiveReport}
              className="px-4 py-2 text-sm font-semibold rounded border border-red-700 text-red-800 bg-red-50 hover:bg-red-100 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
              aria-expanded={divertMenuOpen}
            >
              ER Full: Divert
            </button>
          </div>

          {divertMenuOpen && state.hasActiveReport && (
            <div className="border border-borderSubtle rounded bg-canvas p-3.5 space-y-2.5">
              <label
                htmlFor="alternate-hospital-select"
                className="block text-sm font-medium text-ink"
              >
                Select Alternate Hospital ({activeCorridor.stretchLabel})
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  id="alternate-hospital-select"
                  value={selectedDivertId}
                  onChange={(e) => setSelectedDivertId(e.target.value)}
                  className="flex-1 text-sm border border-borderSubtle rounded bg-surface px-3 py-2 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <optgroup label="Recommended Corridor Alternates">
                    {alternateOptions.map((hosp) => (
                      <option key={hosp.id} value={hosp.id}>
                        {hosp.name} ({hosp.distanceKm} km)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="All NH-275 Network Hospitals">
                    {otherOptions.map((hosp) => (
                      <option key={hosp.id} value={hosp.id}>
                        {hosp.name} ({hosp.distanceKm} km)
                      </option>
                    ))}
                  </optgroup>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onDivertHospital(selectedDivertId);
                    setDivertMenuOpen(false);
                  }}
                  className="px-4 py-2 text-sm font-semibold rounded bg-red-700 hover:bg-red-800 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-700 shrink-0"
                >
                  Confirm Diversion
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Auto-Generated ER Prep Checklist */}
        <div className="space-y-2.5">
          <h3 className="text-base font-semibold text-ink">
            Auto-Generated ER Prep Checklist
          </h3>
          {state.checklist.length === 0 ? (
            <p className="text-sm text-inkMuted border border-borderSubtle rounded bg-canvas p-3.5">
              Checklist generates dynamically once a live voice report is parsed.
            </p>
          ) : (
            <ul className="divide-y divide-borderSubtle border border-borderSubtle rounded bg-canvas">
              {state.checklist.map((item) => (
                <li
                  key={item.id}
                  className="px-3.5 py-3 flex items-center justify-between gap-3"
                >
                  <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer flex-1">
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
                    className={`text-xs font-mono px-2 py-0.5 rounded border ${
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

        {/* Chronological Updates Timeline */}
        <div className="space-y-2.5">
          <h3 className="text-base font-semibold text-ink">
            Chronological Updates Timeline
          </h3>
          {state.timeline.length === 0 ? (
            <p className="text-sm text-inkMuted border border-borderSubtle rounded bg-canvas p-3.5">
              Standby. No voice reports or ER updates logged yet.
            </p>
          ) : (
            <ol className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {state.timeline.map((ev) => (
                <li
                  key={ev.id}
                  className="border border-borderSubtle rounded bg-canvas px-3.5 py-2.5 text-sm space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{ev.title}</span>
                    <span className="font-mono text-xs text-inkMuted">
                      {ev.timestamp}
                    </span>
                  </div>
                  <p className="text-inkMuted">{ev.detail}</p>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Patient Contact, ABHA ID, and Medico-Legal Handover Export */}
        <div className="border border-borderSubtle rounded bg-canvas p-4 space-y-3.5">
          <h3 className="text-base font-semibold text-ink">
            Patient Contact and Medico-Legal Handover Export
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="patient-phone-input"
                className="block text-sm font-medium text-ink mb-1"
              >
                Patient / Attendant Phone (+91)
              </label>
              <input
                id="patient-phone-input"
                type="tel"
                inputMode="tel"
                maxLength={15}
                value={state.patientPhone}
                onChange={(e) => onPatientPhoneChange(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full text-sm font-mono border border-borderSubtle rounded bg-surface px-3 py-2 text-ink placeholder:text-inkMuted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>

            <div>
              <label
                htmlFor="abha-id-input"
                className="block text-sm font-medium text-ink mb-1"
              >
                14-Digit ABHA Health ID (Optional)
              </label>
              <input
                id="abha-id-input"
                type="text"
                inputMode="numeric"
                maxLength={17}
                value={state.abhaId}
                onChange={(e) => onAbhaIdChange(e.target.value)}
                placeholder="91-1234-5678-9012"
                className="w-full text-sm font-mono border border-borderSubtle rounded bg-surface px-3 py-2 text-ink placeholder:text-inkMuted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              {!isAbhaValid && (
                <p className="text-xs text-amber-800 mt-1">
                  Enter 14 digits for a complete ABHA ID, or leave blank.
                </p>
              )}
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={state.abhaConsent}
              onChange={(e) => onAbhaConsentChange(e.target.checked)}
              className="w-4 h-4 mt-1 accent-accent rounded border-borderSubtle"
            />
            <span>
              Patient or attendant verbal consent recorded for ABDM pre-arrival
              clinical handover.
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleExportSummary}
              disabled={!state.hasActiveReport}
              className="px-4 py-2 text-sm font-semibold rounded bg-accent hover:bg-accentHover text-white disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <DownloadIcon className="w-4 h-4" />
              <span>Export Handover Summary</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={!state.hasActiveReport}
              className="no-print px-4 py-2 text-sm font-medium rounded border border-borderSubtle bg-surface hover:bg-surfaceMuted text-ink disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Print Sheet
            </button>
          </div>

          {exportNotice && (
            <p className="text-xs text-green-800 font-medium">{exportNotice}</p>
          )}
        </div>
      </div>
    </section>
  );
}
