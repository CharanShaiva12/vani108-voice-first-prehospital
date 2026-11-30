import React from "react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-borderSubtle bg-surface mt-auto">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-inkMuted">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold text-ink">Vani108</span>
          <span>2026 Vani108 Pre-Hospital Triage System</span>
          <a
            href="mailto:charanshaiva08@gmail.com"
            className="underline underline-offset-2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            charanshaiva08@gmail.com
          </a>
          <a
            href="tel:+918000000108"
            className="underline underline-offset-2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            +91-80000-00108 [DRAFT]
          </a>
        </div>
        <div className="flex items-center gap-4">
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
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
