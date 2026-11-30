"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CloseIcon, MenuIcon, PulseLogoIcon } from "./Icons";
import { ViewMode } from "@/lib/types";

interface SiteHeaderProps {
  viewMode?: ViewMode;
  onViewModeChange?: (mode: ViewMode) => void;
  showViewToggles?: boolean;
}

export function SiteHeader({
  viewMode = "split",
  onViewModeChange,
  showViewToggles = false,
}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const viewOptions: Array<{ id: ViewMode; label: string }> = [
    { id: "split", label: "Split View" },
    { id: "emt", label: "EMT Ambulance View" },
    { id: "er", label: "Hospital ER View" },
  ];

  return (
    <header className="no-print border-b border-borderSubtle bg-surface sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 text-ink font-semibold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm shrink-0"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-accent text-white">
              <PulseLogoIcon className="w-4 h-4" />
            </span>
            <span className="text-base font-bold">Vani108</span>
          </Link>
          <span className="hidden lg:inline-block h-4 w-px bg-borderSubtle" aria-hidden="true" />
          <p className="hidden lg:block text-xs text-inkMuted truncate">
            NH-275 Mysuru-Bengaluru Pre-Hospital Voice Triage
          </p>
        </div>

        {showViewToggles && onViewModeChange && (
          <div
            className="hidden md:flex items-center border border-borderSubtle rounded bg-canvas p-0.5"
            role="group"
            aria-label="Workspace view mode"
          >
            {viewOptions.map((opt) => {
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onViewModeChange(opt.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? "bg-accent text-white"
                      : "text-inkMuted hover:text-ink"
                  }`}
                  aria-pressed={active}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-inkMuted shrink-0">
          <Link
            href="/"
            className="hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            Workspace
          </Link>
          <Link
            href="/privacy"
            className="hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            Terms
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center p-2 rounded border border-borderSubtle text-ink hover:bg-surfaceMuted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile view toggles */}
      {showViewToggles && onViewModeChange && (
        <div className="md:hidden border-t border-borderSubtle bg-canvas px-4 py-2">
          <div
            className="grid grid-cols-3 gap-1 border border-borderSubtle rounded bg-surface p-0.5"
            role="group"
            aria-label="Mobile workspace view mode"
          >
            {viewOptions.map((opt) => {
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onViewModeChange(opt.id)}
                  className={`px-1.5 py-1.5 text-[11px] font-medium rounded-sm text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? "bg-accent text-white"
                      : "text-inkMuted hover:text-ink"
                  }`}
                  aria-pressed={active}
                >
                  {opt.id === "split"
                    ? "Split View"
                    : opt.id === "emt"
                    ? "EMT Ambulance"
                    : "Hospital ER"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-borderSubtle bg-surface px-4 py-3 flex flex-col gap-2.5 text-sm font-medium"
        >
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1 text-ink hover:text-accent"
          >
            Command Workspace
          </Link>
          <Link
            href="/privacy"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1 text-inkMuted hover:text-accent"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            onClick={() => setMobileMenuOpen(false)}
            className="py-1 text-inkMuted hover:text-accent"
          >
            Terms of Service
          </Link>
        </nav>
      )}
    </header>
  );
}
