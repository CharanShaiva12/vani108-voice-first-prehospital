"use client";

import React from "react";
import {
  getAmbulanceById,
  getCorridorById,
  getHospitalById,
} from "@/lib/fleet-data";
import { HandoverState } from "@/lib/types";

interface CorridorMapProps {
  state: HandoverState;
}

const HIGHWAY_WAYPOINTS = [
  { label: "Mysuru", lat: 12.2958, lng: 76.6394 },
  { label: "Srirangapatna", lat: 12.4237, lng: 76.6828 },
  { label: "Mandya", lat: 12.5218, lng: 76.8951 },
  { label: "Maddur", lat: 12.5844, lng: 77.0439 },
  { label: "Channapatna", lat: 12.6518, lng: 77.2067 },
  { label: "Ramanagara", lat: 12.7209, lng: 77.2799 },
  { label: "Bidadi", lat: 12.7972, lng: 77.3867 },
  { label: "Kengeri", lat: 12.9077, lng: 77.4820 },
];

const MIN_LAT = 12.24;
const MAX_LAT = 12.95;
const MIN_LNG = 76.57;
const MAX_LNG = 77.54;
const SVG_W = 640;
const SVG_H = 220;
const PAD_X = 36;
const PAD_Y = 26;

function project(lat: number, lng: number): { x: number; y: number } {
  const x =
    PAD_X + ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * (SVG_W - PAD_X * 2);
  const y =
    SVG_H -
    PAD_Y -
    ((lat - MIN_LAT) / (MAX_LAT - MIN_LAT)) * (SVG_H - PAD_Y * 2);
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

function formatEta(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CorridorMap({ state }: CorridorMapProps) {
  const ambulance = getAmbulanceById(state.ambulanceId);
  const hospital = getHospitalById(state.hospitalId);
  const corridor = getCorridorById(state.corridorId);
  const divertTarget = state.divertHospitalId
    ? getHospitalById(state.divertHospitalId)
    : null;

  const ambPt = project(ambulance.lat, ambulance.lng);
  const hospPt = project(hospital.lat, hospital.lng);
  const activeDest = divertTarget ?? hospital;
  const destPt = project(activeDest.lat, activeDest.lng);

  const highwayPoints = HIGHWAY_WAYPOINTS.map((wp) => {
    const pt = project(wp.lat, wp.lng);
    return `${pt.x},${pt.y}`;
  }).join(" ");

  const alternateHospitals = corridor.alternateHospitalIds.map((id) =>
    getHospitalById(id)
  );

  return (
    <div className="border border-borderSubtle rounded bg-canvas p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-semibold text-ink">
          Live NH-275 Corridor Route Map
        </span>
        <span className="font-mono text-sm font-semibold text-ink">
          {activeDest.distanceKm.toFixed(1)} km | ETA {formatEta(state.etaSeconds)}
        </span>
      </div>

      <div className="w-full overflow-hidden rounded border border-borderSubtle bg-surface">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto block"
          role="img"
          aria-label={`Route map from ${ambulance.id} to ${activeDest.name}`}
        >
          {/* Subtle grid lines */}
          <line x1="0" y1="55" x2={SVG_W} y2="55" stroke="#F1EFEA" strokeWidth="1" />
          <line x1="0" y1="110" x2={SVG_W} y2="110" stroke="#F1EFEA" strokeWidth="1" />
          <line x1="0" y1="165" x2={SVG_W} y2="165" stroke="#F1EFEA" strokeWidth="1" />

          {/* NH-275 Expressway Baseline */}
          <polyline
            fill="none"
            stroke="#D6D3CD"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={highwayPoints}
          />

          {/* Highway Town Waypoints */}
          {HIGHWAY_WAYPOINTS.map((wp, idx) => {
            const pt = project(wp.lat, wp.lng);
            const labelOffsetY = idx % 2 === 0 ? 15 : -10;
            return (
              <g key={wp.label}>
                <circle cx={pt.x} cy={pt.y} r="3" fill="#71717A" />
                <text
                  x={pt.x}
                  y={pt.y + labelOffsetY}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#52525B"
                  fontFamily="sans-serif"
                >
                  {wp.label}
                </text>
              </g>
            );
          })}

          {/* Active Route Line from Ambulance to Destination Hospital */}
          <line
            x1={ambPt.x}
            y1={ambPt.y}
            x2={destPt.x}
            y2={destPt.y}
            stroke={divertTarget ? "#B91C1C" : "#0F4C5C"}
            strokeWidth="3"
            strokeDasharray="6 4"
          />

          {/* Alternate Diversion Hospital Pins (shown when diverted) */}
          {state.erStatus === "DIVERTED" &&
            alternateHospitals.map((alt) => {
              const pt = project(alt.lat, alt.lng);
              const isChosen = divertTarget?.id === alt.id;
              return (
                <g key={alt.id}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isChosen ? 7 : 5}
                    fill={isChosen ? "#B91C1C" : "#B45309"}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </g>
              );
            })}

          {/* Primary Hospital Pin */}
          {!divertTarget && (
            <g>
              <circle
                cx={hospPt.x}
                cy={hospPt.y}
                r="7"
                fill="#15803D"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={hospPt.x}
                y={hospPt.y - 12}
                textAnchor="middle"
                fontSize="10"
                fontWeight="bold"
                fill="#15803D"
                fontFamily="sans-serif"
              >
                ER
              </text>
            </g>
          )}

          {/* Ambulance / Active Incident Pin */}
          <g>
            <circle
              cx={ambPt.x}
              cy={ambPt.y}
              r="7"
              fill="#0F4C5C"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text
              x={ambPt.x}
              y={ambPt.y - 12}
              textAnchor="middle"
              fontSize="10"
              fontWeight="bold"
              fill="#0F4C5C"
              fontFamily="monospace"
            >
              {ambulance.id}
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-inkMuted">
        <span>
          Origin: <strong className="text-ink">{state.atmist.incidentLocation ?? ambulance.baseLocation}</strong>
        </span>
        <span>
          Destination: <strong className="text-ink">{activeDest.name}</strong>
        </span>
      </div>
    </div>
  );
}
